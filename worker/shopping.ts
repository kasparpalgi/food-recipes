// /api/shopping: the home's list. Every change but a tick answers with the list.
// DELETE /api/shopping/:id takes one line off, bought or not.
// POST /api/shopping/ticked/pantry: what is in the basket goes to the pantry, off the list.
import { VISIBLE } from './access';
import { currentUser } from './auth';
import { isDay } from './cooking';
import { mergeLines, shoppingLines, type Line } from './foods';
import { error, json } from './http';
import { parseIngredient, type Ingredient } from './ingredients';
import { alwaysHave } from './pantry';

type Item = Line & { id: number; ticked: number };
type Scaled = Ingredient & { base: number | null; servings: number | null };

const items = async (db: D1Database, home: number) =>
	(
		await db
			.prepare('SELECT id, key, name, amount, ticked FROM shopping WHERE home_id = ? ORDER BY id')
			.bind(home)
			.all<Item>()
	).results;

const show = async (db: D1Database, home: number) =>
	json(
		(await items(db, home)).map(({ id, key, name, amount, ticked }) => ({
			id,
			key,
			name,
			amount,
			ticked: !!ticked
		}))
	);

/** Merges lines into the list. A ticked food is already bought, so it starts again from zero. */
async function add(db: D1Database, home: number, lines: Line[], also: D1PreparedStatement[] = []) {
	const open = (await items(db, home)).filter((i) => !i.ticked);
	const keys = new Set(lines.map((l) => l.key));
	const merged = mergeLines([...open.filter((i) => keys.has(i.key)), ...lines]);
	// One statement however long the list is: D1 limits queries per request.
	const upsert = db
		.prepare(
			`INSERT INTO shopping (home_id, key, name, amount)
			 SELECT ?, value ->> 'key', value ->> 'name', value ->> 'amount' FROM json_each(?) WHERE true
			 ON CONFLICT (home_id, key) DO UPDATE SET amount = excluded.amount, ticked = 0`
		)
		.bind(home, JSON.stringify(merged));
	await db.batch([upsert, ...also]);
	return show(db, home);
}

/** Of a recipe that doesn't say how many it serves, servings is how many times to make it. */
const scaled = (rows: Scaled[]) =>
	rows.flatMap((r) => shoppingLines(r, r.servings ? r.servings / (r.base || 1) : 1));

/** What recipes need, scaled, without the foods always at home. */
async function needed(db: D1Database, home: number, rows: Scaled[]) {
	const have = await alwaysHave(db, home);
	return scaled(rows).filter((l) => !have.has(l.key));
}

/** line: only that ingredient, by its place. Asked for by itself, it goes on the list even when
 *  it is always at home: it ran out. */
async function addRecipe(
	db: D1Database,
	home: number,
	me: number,
	id: unknown,
	servings: unknown,
	line: unknown
) {
	const { results } = await db
		.prepare(
			`SELECT i.amount, i.unit, i.food, i.note, r.servings AS base, ? AS servings
			 FROM recipes r JOIN ingredients i ON i.recipe_id = r.id
			 WHERE r.id = ? AND ${VISIBLE} AND (? IS NULL OR i.position = ?) ORDER BY i.position`
		)
		.bind(servings, id, me, line, line)
		.all<Scaled>();
	if (!results.length) return error('No ingredients to add', 404);
	return add(db, home, line === null ? await needed(db, home, results) : scaled(results));
}

const clear = (db: D1Database, home: number) =>
	db.prepare('DELETE FROM shopping WHERE home_id = ? AND ticked').bind(home);

/** What is in the basket is at home now. A new pack: its amount replaces the old one's, and
 *  nobody has said its best-before day yet. */
async function stock(db: D1Database, home: number) {
	await db.batch([
		db
			.prepare(
				`INSERT INTO pantry (home_id, key, name, amount)
				 SELECT home_id, key, name, amount FROM shopping WHERE home_id = ? AND ticked
				 ON CONFLICT DO UPDATE SET amount = excluded.amount, expires = NULL`
			)
			.bind(home),
		clear(db, home)
	]);
	return show(db, home);
}

/** The planned dishes from one day to another that are not on the list yet. */
async function addDays(db: D1Database, home: number, me: number, from: string, to: string) {
	const { results } = await db
		.prepare(
			`SELECT i.amount, i.unit, i.food, i.note, r.servings AS base, p.servings
			 FROM plan p JOIN recipes r ON r.id = p.recipe_id JOIN ingredients i ON i.recipe_id = r.id
			 WHERE p.home_id = ? AND p.day BETWEEN ? AND ? AND NOT p.listed AND ${VISIBLE}
			 ORDER BY p.day, p.id, i.position`
		)
		.bind(home, from, to, me)
		.all<Scaled>();
	const listed = db
		.prepare('UPDATE plan SET listed = 1 WHERE home_id = ? AND day BETWEEN ? AND ?')
		.bind(home, from, to);
	return add(db, home, await needed(db, home, results), [listed]);
}

/** A line typed by hand: "2 sibulat". Its note stays, as there is no recipe to look it up in. */
function addText(db: D1Database, home: number, text: string) {
	const i = parseIngredient(text.trim().slice(0, 300));
	if (!i.food) return error('Write what to buy', 400);
	return add(db, home, shoppingLines(i.note ? { ...i, food: `${i.food} (${i.note})` } : i));
}

/** Not always whole: 400 g of mince for a recipe that takes 500 g makes 3.2 of its 4. */
export const isServings = (v: unknown): v is number | null =>
	v === null || (typeof v === 'number' && v > 0 && v <= 1000);
const isPlace = (v: unknown) => Number.isInteger(v) && (v as number) >= 0;

export async function handleShopping(req: Request, db: D1Database, path: string) {
	const user = await currentUser(req, db);
	if (!user) return error('Not logged in', 401);
	const m = req.method;
	const body = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;

	if (path === '/api/shopping' && m === 'GET') return show(db, user.home);
	if (path === '/api/shopping' && m === 'POST') {
		const { text, recipe, servings = null, line = null, from, to } = body;
		if (typeof text === 'string') return addText(db, user.home, text);
		if (Number.isInteger(recipe) && isServings(servings) && (line === null || isPlace(line)))
			return addRecipe(db, user.home, user.id, recipe, servings, line);
		if (isDay(from) && isDay(to)) return addDays(db, user.home, user.id, from, to);
		return error('Give a text, a recipe, or the days from and to', 400);
	}
	if (path === '/api/shopping/ticked' && m === 'DELETE') {
		await clear(db, user.home).run();
		return show(db, user.home);
	}
	if (path === '/api/shopping/ticked/pantry' && m === 'POST') return stock(db, user.home);
	const id = path.match(/^\/api\/shopping\/(\d+)$/)?.[1];
	if (id && m === 'PUT') {
		const { meta } = await db
			.prepare(
				// In any of my homes: a tick made without signal may arrive after I opened another one.
				`UPDATE shopping SET ticked = ? WHERE id = ?
				 AND home_id IN (SELECT home_id FROM members WHERE user_id = ?)`
			)
			.bind(body.ticked ? 1 : 0, Number(id), user.id)
			.run();
		return meta.changes ? new Response(null, { status: 204 }) : error('Not on the list', 404);
	}
	if (id && m === 'DELETE') {
		await db
			.prepare('DELETE FROM shopping WHERE id = ? AND home_id = ?')
			.bind(Number(id), user.home)
			.run();
		return show(db, user.home);
	}
	return error('Not found', 404);
}
