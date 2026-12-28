// /api/recipes: list, get, create, update, delete. Who sees a recipe: worker/access.ts; anyone can
// read a public one (worker/public.ts). Only who added it changes it. Otherwise it answers 404,
// the same as one that does not exist.
import { readFilters } from '../src/lib/filters';
import { flagsIn } from '../src/lib/flags';
import { LANGS, readLang, type Lang } from '../src/lib/i18n';
import { ADDED_BY, MEMBERS, VISIBLE } from './access';
import { currentUser, type User } from './auth';
import { cookingOf, handleCooking } from './cooking';
import { shoppingLines } from './foods';
import { shareWith } from './homes';
import { error, json } from './http';
import { dropImages, owns, type ImageEnv } from './images';
import type { Ingredient } from './ingredients';
import { listQuery } from './list-query';
import { PICTURES, publicRecipe } from './public';
import { readRecipe, type RecipeInput } from './recipe-input';

const TAGS = `(SELECT json_group_array(t.name) FROM recipe_tags rt JOIN tags t ON t.id = rt.tag_id
	WHERE rt.recipe_id = r.id) AS tags`;

type Row = Record<string, unknown> & { tags: string };
const withTags = (r: Row) => ({ ...r, tags: (JSON.parse(r.tags) as string[]).sort() });

async function list(req: Request, db: D1Database, user: User, lang: Lang) {
	const f = readFilters(new URL(req.url).searchParams);
	// Logged out: no stars of my own, no home, no days made. Stars are everyone's average.
	if (!user.id) Object.assign(f, { rated: 'average', all: false, idle: null });
	const { sql, params } = listQuery(user, f, lang);
	const { results } = await db
		.prepare(sql)
		.bind(...params)
		.all<Row>();
	return json(results.map(withTags));
}

/** Every tag on at least one recipe I see, for the filter chips. */
async function tags(db: D1Database, me: number) {
	const { results } = await db
		.prepare(
			`SELECT DISTINCT t.name FROM tags t JOIN recipe_tags rt ON rt.tag_id = t.id
			 JOIN recipes r ON r.id = rt.recipe_id WHERE ${VISIBLE} ORDER BY t.name`
		)
		.bind(me)
		.all<{ name: string }>();
	return json(results.map((r) => r.name));
}

/** The country code of every flag in the titles I see, to filter by. */
async function flags(db: D1Database, me: number) {
	const { results } = await db
		.prepare(`SELECT r.title FROM recipes r WHERE ${VISIBLE}`)
		.bind(me)
		.all<{ title: string }>();
	return json([...new Set(results.flatMap((r) => flagsIn(r.title)))].sort());
}

/** Every category on at least one recipe I see. name: to filter by. label: a kept translation of
 *  it into lang, when one of its recipes has one, else the same as name. */
export async function categories(db: D1Database, me: number, lang: Lang) {
	const { results } = await db
		.prepare(
			`SELECT r.category AS name,
				COALESCE(MAX(json_extract(tr.body, '$.category')), r.category) AS label
			 FROM recipes r
			 LEFT JOIN translations tr ON tr.recipe_id = r.id AND tr.lang = ?
			 WHERE r.category <> '' AND ${VISIBLE}
			 GROUP BY r.category COLLATE NOCASE ORDER BY r.category COLLATE NOCASE`
		)
		.bind(lang, me)
		.all<{ name: string; label: string }>();
	return results;
}

/** lang: the app's. A kept translation into it comes along; none kept yet, the field is left out.
 *  untranslated: the languages with none kept, the app's first. */
async function get(db: D1Database, user: User, id: number, lang: Lang) {
	const recipe = await db
		.prepare(`SELECT r.*, ${TAGS}, ${ADDED_BY} FROM recipes r WHERE r.id = ? AND ${VISIBLE}`)
		.bind(user.id, id, user.id)
		.first<Row>();
	if (!recipe) return publicRecipe(db, id, lang);
	const [ingredients, links, images, pictures, others, homes, kept] = await db.batch([
		db
			.prepare(
				'SELECT amount, unit, food, note FROM ingredients WHERE recipe_id = ? ORDER BY position'
			)
			.bind(id),
		db.prepare('SELECT url, comment FROM links WHERE recipe_id = ? ORDER BY position').bind(id),
		db.prepare('SELECT id, key, step FROM images WHERE recipe_id = ? ORDER BY id').bind(id),
		db.prepare(PICTURES).bind(id),
		db
			.prepare(
				`SELECT u.email, s.stars FROM ratings s JOIN users u ON u.id = s.user_id
				 WHERE s.recipe_id = ? AND u.id <> ? AND u.id IN (${MEMBERS}) ORDER BY u.email`
			)
			.bind(id, user.id, user.home),
		// For who added it, who may change them.
		db
			.prepare(
				`SELECT rh.home_id FROM recipe_homes rh JOIN recipes r ON r.id = rh.recipe_id
				 WHERE r.id = ? AND r.user_id = ? AND rh.home_id <> ?`
			)
			.bind(id, user.id, user.home),
		db.prepare('SELECT lang, body FROM translations WHERE recipe_id = ?').bind(id)
	]);
	delete recipe.user_id;
	const translations = kept.results as { lang: Lang; body: string }[];
	const translation = translations.find((t) => t.lang === lang);
	const langs = (Object.keys(LANGS) as Lang[]).sort((a) => (a === lang ? -1 : 1));
	return json({
		...withTags(recipe),
		ingredients: (ingredients.results as Ingredient[]).map((i) => ({ ...i, buy: buy(i) })),
		links: links.results,
		images: images.results,
		pictures: pictures.results,
		others: others.results,
		homes: (homes.results as { home_id: number }[]).map((h) => h.home_id),
		...(await cookingOf(db, user, id)),
		untranslated: langs.filter((l) => !translations.some((t) => t.lang === l)),
		...(translation && { translation: JSON.parse(translation.body) as unknown })
	});
}

/** What to buy for a line, to price it; null when that is nothing or several ("soola ja pipart"). */
function buy(i: Ingredient) {
	const [line, ...more] = shoppingLines(i);
	return line && !more.length ? { key: line.key, amount: line.amount } : null;
}

const FIELDS = [
	'title',
	'category',
	'description',
	'servings',
	'prep_min',
	'cook_min',
	'image_url',
	'steps',
	'notes'
] as const;
const values = (r: RecipeInput) => FIELDS.map((f) => r[f]);

/** Replaces a recipe's ingredients, links, linked pictures and tags. Call only after the ownership check. */
async function writeChildren(db: D1Database, userId: number, id: number, r: RecipeInput) {
	await db.batch([
		db.prepare('DELETE FROM ingredients WHERE recipe_id = ?').bind(id),
		db.prepare('DELETE FROM links WHERE recipe_id = ?').bind(id),
		db.prepare('DELETE FROM picture_links WHERE recipe_id = ?').bind(id),
		db.prepare('DELETE FROM recipe_tags WHERE recipe_id = ?').bind(id),
		db.prepare('DELETE FROM translations WHERE recipe_id = ?').bind(id),
		...r.links.map((l, n) =>
			db
				.prepare('INSERT INTO links (recipe_id, position, url, comment) VALUES (?, ?, ?, ?)')
				.bind(id, n, l.url, l.comment)
		),
		...r.pictures.map((p, n) =>
			db
				.prepare('INSERT INTO picture_links (recipe_id, position, url, step) VALUES (?, ?, ?, ?)')
				.bind(id, n, p.url, p.step)
		),
		...r.ingredients.map((i, n) =>
			db
				.prepare(
					'INSERT INTO ingredients (recipe_id, position, amount, unit, food, note) VALUES (?, ?, ?, ?, ?, ?)'
				)
				.bind(id, n, i.amount, i.unit, i.food, i.note)
		),
		...r.tags.flatMap((name) => [
			db
				.prepare('INSERT INTO tags (user_id, name) VALUES (?, ?) ON CONFLICT DO NOTHING')
				.bind(userId, name),
			db
				.prepare(
					'INSERT INTO recipe_tags (recipe_id, tag_id) SELECT ?, id FROM tags WHERE user_id = ? AND name = ?'
				)
				.bind(id, userId, name)
		])
	]);
}

const VISIBILITY = ['public', 'homes', 'me'];

async function save(req: Request, db: D1Database, user: User, id: number | null) {
	const body = (await req.json().catch(() => null)) as {
		homes?: unknown;
		visibility?: unknown;
	} | null;
	const r = readRecipe(body);
	if (r instanceof Response) return r;
	// Not told: public when new, unchanged when saved again.
	const visibility = VISIBILITY.find((v) => v === body?.visibility) ?? null;
	if (id === null) {
		const [added] = await db.batch<{ id: number }>([
			db
				.prepare(
					`INSERT INTO recipes (user_id, visibility, ${FIELDS.join(', ')})
					 VALUES (?, ?, ${FIELDS.map(() => '?').join(', ')}) RETURNING id`
				)
				.bind(user.id, visibility ?? 'public', ...values(r)),
			db
				.prepare('INSERT INTO recipe_homes (recipe_id, home_id) VALUES (last_insert_rowid(), ?)')
				.bind(user.home)
		]);
		id = added.results[0].id;
	} else {
		const { meta } = await db
			.prepare(
				`UPDATE recipes AS r SET ${FIELDS.map((f) => `${f} = ?`).join(', ')}, visibility = COALESCE(?, visibility), updated_at = datetime('now')
				 WHERE r.id = ? AND r.user_id = ? AND ${VISIBLE}`
			)
			.bind(...values(r), visibility, id, user.id, user.id)
			.run();
		if (!meta.changes) return error('Recipe not found', 404);
	}
	await writeChildren(db, user.id, id, r);
	if (Array.isArray(body?.homes)) await shareWith(db, user, id, body.homes);
	return json({ id }, req.method === 'POST' ? 201 : 200);
}

async function remove(env: ImageEnv, userId: number, id: number) {
	if (!(await owns(env.DB, userId, id))) return error('Recipe not found', 404);
	await dropImages(env, id);
	await env.DB.prepare('DELETE FROM recipes WHERE id = ?').bind(id).run();
	return new Response(null, { status: 204 });
}

/** Logged out: VISIBLE then finds only the public ones, and nobody's email. */
const GUEST: User = { id: 0, email: '', home: 0 };
const READS = ['/api/tags', '/api/flags', '/api/categories', '/api/recipes'];

/** /api/tags, /api/flags, /api/categories, /api/recipes[/:id[/rating|/cooked[/:date]]]. Logged out: read the
 *  public ones, list them with search and filters. */
export async function handleRecipes(req: Request, env: ImageEnv, path: string) {
	const db = env.DB;
	const m = req.method;
	const logged = await currentUser(req, db);
	const lang = readLang(req.headers.get('Accept-Language'));
	const one = path.match(/^\/api\/recipes\/(\d+)$/);
	if (!logged && one && m === 'GET') return publicRecipe(db, Number(one[1]), lang);
	const reads = m === 'GET' && READS.includes(path);
	if (!logged && !reads) return error('Not logged in', 401);
	const user = logged ?? GUEST;
	if (path === '/api/tags' && m === 'GET') return tags(db, user.id);
	if (path === '/api/flags' && m === 'GET') return flags(db, user.id);
	if (path === '/api/categories' && m === 'GET') return json(await categories(db, user.id, lang));
	const route = path.match(/^\/api\/recipes(?:\/(\d+)(?:\/(rating|cooked)(?:\/([\d-]{10}))?)?)?$/);
	if (!route) return error('Not found', 404);
	const [, rawId, what, date] = route;
	const id = rawId ? Number(rawId) : null;
	if (what && id !== null) return handleCooking(req, db, user, id, what, date);
	if (id === null && m === 'GET') return list(req, db, user, lang);
	if (id === null && m === 'POST') return save(req, db, user, null);
	if (id !== null && m === 'GET') return get(db, user, id, lang);
	if (id !== null && m === 'PUT') return save(req, db, user, id);
	if (id !== null && m === 'DELETE') return remove(env, user.id, id);
	return error('Not found', 404);
}
