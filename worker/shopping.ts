// /api/shopping: the logged-in user's own list. Every change but a tick answers with the list.
import { VISIBLE } from './access';
import { currentUser } from './auth';
import { isDay } from './cooking';
import { mergeLines, shoppingLines, type Line } from './foods';
import { error, json } from './http';
import { parseIngredient, type Ingredient } from './ingredients';
import { alwaysHave } from './pantry';

type Item = Line & { id: number; ticked: number };
type Scaled = Ingredient & { base: number | null; servings: number | null };

const items = async (db: D1Database, userId: number) =>
	(
		await db
			.prepare('SELECT id, key, name, amount, ticked FROM shopping WHERE user_id = ? ORDER BY id')
			.bind(userId)
			.all<Item>()
	).results;

const show = async (db: D1Database, userId: number) =>
	json(
		(await items(db, userId)).map(({ id, name, amount, ticked }) => ({
			id,
			name,
			amount,
			ticked: !!ticked
		}))
	);

/** Merges lines into the list. A ticked food is already bought, so it starts again from zero. */
async function add(
	db: D1Database,
	userId: number,
	lines: Line[],
	also: D1PreparedStatement[] = []
) {
	const open = (await items(db, userId)).filter((i) => !i.ticked);
	const keys = new Set(lines.map((l) => l.key));
	const merged = mergeLines([...open.filter((i) => keys.has(i.key)), ...lines]);
	// One statement however long the list is: D1 limits queries per request.
	const upsert = db
		.prepare(
			`INSERT INTO shopping (user_id, key, name, amount)
			 SELECT ?, value ->> 'key', value ->> 'name', value ->> 'amount' FROM json_each(?) WHERE true
			 ON CONFLICT (user_id, key) DO UPDATE SET amount = excluded.amount, ticked = 0`
		)
		.bind(userId, JSON.stringify(merged));
	await db.batch([upsert, ...also]);
	return show(db, userId);
}

/** What recipes need, scaled, without the foods I always have. */
async function needed(db: D1Database, userId: number, rows: Scaled[]) {
	const have = await alwaysHave(db, userId);
	return rows
		.flatMap((r) => shoppingLines(r, r.base && r.servings ? r.servings / r.base : 1))
		.filter((l) => !have.has(l.key));
}

async function addRecipe(db: D1Database, userId: number, id: unknown, servings: unknown) {
	const { results } = await db
		.prepare(
			`SELECT i.amount, i.unit, i.food, i.note, r.servings AS base, ? AS servings
			 FROM recipes r JOIN ingredients i ON i.recipe_id = r.id
			 WHERE r.id = ? AND ${VISIBLE} ORDER BY i.position`
		)
		.bind(servings, id, userId)
		.all<Scaled>();
	if (!results.length) return error('No ingredients to add', 404);
	return add(db, userId, await needed(db, userId, results));
}

/** The planned dishes from one day to another that are not on the list yet. */
async function addDays(db: D1Database, userId: number, from: string, to: string) {
	const { results } = await db
		.prepare(
			`SELECT i.amount, i.unit, i.food, i.note, r.servings AS base, p.servings
			 FROM plan p JOIN recipes r ON r.id = p.recipe_id JOIN ingredients i ON i.recipe_id = r.id
			 WHERE p.user_id = ? AND p.day BETWEEN ? AND ? AND NOT p.listed AND ${VISIBLE}
			 ORDER BY p.day, p.id, i.position`
		)
		.bind(userId, from, to, userId)
		.all<Scaled>();
	const listed = db
		.prepare('UPDATE plan SET listed = 1 WHERE user_id = ? AND day BETWEEN ? AND ?')
		.bind(userId, from, to);
	return add(db, userId, await needed(db, userId, results), [listed]);
}

/** A line typed by hand: "2 sibulat". Its note stays, as there is no recipe to look it up in. */
function addText(db: D1Database, userId: number, text: string) {
	const i = parseIngredient(text.trim().slice(0, 300));
	if (!i.food) return error('Write what to buy', 400);
	return add(db, userId, shoppingLines(i.note ? { ...i, food: `${i.food} (${i.note})` } : i));
}

export const isServings = (v: unknown): v is number | null =>
	v === null || (Number.isInteger(v) && (v as number) > 0 && (v as number) <= 1000);

export async function handleShopping(req: Request, db: D1Database, path: string) {
	const user = await currentUser(req, db);
	if (!user) return error('Not logged in', 401);
	const m = req.method;
	const body = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;

	if (path === '/api/shopping' && m === 'GET') return show(db, user.id);
	if (path === '/api/shopping' && m === 'POST') {
		const { text, recipe, servings = null, from, to } = body;
		if (typeof text === 'string') return addText(db, user.id, text);
		if (Number.isInteger(recipe) && isServings(servings))
			return addRecipe(db, user.id, recipe, servings);
		if (isDay(from) && isDay(to)) return addDays(db, user.id, from, to);
		return error('Give a text, a recipe, or the days from and to', 400);
	}
	if (path === '/api/shopping/ticked' && m === 'DELETE') {
		await db.prepare('DELETE FROM shopping WHERE user_id = ? AND ticked').bind(user.id).run();
		return show(db, user.id);
	}
	const id = path.match(/^\/api\/shopping\/(\d+)$/)?.[1];
	if (id && m === 'PUT') {
		const { meta } = await db
			.prepare('UPDATE shopping SET ticked = ? WHERE id = ? AND user_id = ?')
			.bind(body.ticked ? 1 : 0, Number(id), user.id)
			.run();
		return meta.changes ? new Response(null, { status: 204 }) : error('Not on the list', 404);
	}
	return error('Not found', 404);
}
