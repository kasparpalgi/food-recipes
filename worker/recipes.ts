// /api/recipes: list, get, create, update, delete. Everyone in the household sees a recipe, only
// who added it changes it. Otherwise it answers 404, the same as one that does not exist.
import { readFilters } from '../src/lib/filters';
import { ADDED_BY, MEMBERS, VISIBLE } from './access';
import { currentUser } from './auth';
import { cookingOf, handleCooking } from './cooking';
import { error, json } from './http';
import { dropImages, owns, type ImageEnv } from './images';
import { listQuery } from './list-query';
import { readRecipe, type RecipeInput } from './recipe-input';

const TAGS = `(SELECT json_group_array(t.name) FROM recipe_tags rt JOIN tags t ON t.id = rt.tag_id
	WHERE rt.recipe_id = r.id) AS tags`;

type Row = Record<string, unknown> & { tags: string };
const withTags = (r: Row) => ({ ...r, tags: (JSON.parse(r.tags) as string[]).sort() });

async function list(req: Request, db: D1Database, userId: number) {
	const { sql, params } = listQuery(userId, readFilters(new URL(req.url).searchParams));
	const { results } = await db
		.prepare(sql)
		.bind(...params)
		.all<Row>();
	return json(results.map(withTags));
}

/** Every tag on at least one recipe I see, for the filter chips. */
async function tags(db: D1Database, userId: number) {
	const { results } = await db
		.prepare(
			`SELECT DISTINCT t.name FROM tags t JOIN recipe_tags rt ON rt.tag_id = t.id
			 JOIN recipes r ON r.id = rt.recipe_id WHERE ${VISIBLE} ORDER BY t.name`
		)
		.bind(userId)
		.all<{ name: string }>();
	return json(results.map((r) => r.name));
}

/** Every category on at least one recipe I see. */
export async function categories(db: D1Database, userId: number) {
	const { results } = await db
		.prepare(
			`SELECT r.category FROM recipes r WHERE r.category <> '' AND ${VISIBLE}
			 GROUP BY r.category COLLATE NOCASE ORDER BY r.category COLLATE NOCASE`
		)
		.bind(userId)
		.all<{ category: string }>();
	return results.map((r) => r.category);
}

async function get(db: D1Database, userId: number, id: number) {
	const recipe = await db
		.prepare(`SELECT r.*, ${TAGS}, ${ADDED_BY} FROM recipes r WHERE r.id = ? AND ${VISIBLE}`)
		.bind(userId, id, userId)
		.first<Row>();
	if (!recipe) return error('Recipe not found', 404);
	const [ingredients, links, images, others] = await db.batch([
		db
			.prepare(
				'SELECT amount, unit, food, note FROM ingredients WHERE recipe_id = ? ORDER BY position'
			)
			.bind(id),
		db.prepare('SELECT url, comment FROM links WHERE recipe_id = ? ORDER BY position').bind(id),
		db.prepare('SELECT id, key FROM images WHERE recipe_id = ? ORDER BY id').bind(id),
		db
			.prepare(
				`SELECT u.email, s.stars FROM ratings s JOIN users u ON u.id = s.user_id
				 WHERE s.recipe_id = ? AND u.id <> ? AND u.id IN (${MEMBERS}) ORDER BY u.email`
			)
			.bind(id, userId, userId)
	]);
	delete recipe.user_id;
	return json({
		...withTags(recipe),
		ingredients: ingredients.results,
		links: links.results,
		images: images.results,
		others: others.results,
		...(await cookingOf(db, userId, id))
	});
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

/** Replaces a recipe's ingredients, links and tags. Call only after the ownership check. */
async function writeChildren(db: D1Database, userId: number, id: number, r: RecipeInput) {
	await db.batch([
		db.prepare('DELETE FROM ingredients WHERE recipe_id = ?').bind(id),
		db.prepare('DELETE FROM links WHERE recipe_id = ?').bind(id),
		db.prepare('DELETE FROM recipe_tags WHERE recipe_id = ?').bind(id),
		...r.links.map((l, n) =>
			db
				.prepare('INSERT INTO links (recipe_id, position, url, comment) VALUES (?, ?, ?, ?)')
				.bind(id, n, l.url, l.comment)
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

async function save(req: Request, db: D1Database, userId: number, id: number | null) {
	const r = readRecipe(await req.json().catch(() => null));
	if (r instanceof Response) return r;
	if (id === null) {
		const row = await db
			.prepare(
				`INSERT INTO recipes (user_id, ${FIELDS.join(', ')}) VALUES (?, ${FIELDS.map(() => '?').join(', ')}) RETURNING id`
			)
			.bind(userId, ...values(r))
			.first<{ id: number }>();
		id = row!.id;
	} else {
		const { meta } = await db
			.prepare(
				`UPDATE recipes SET ${FIELDS.map((f) => `${f} = ?`).join(', ')}, updated_at = datetime('now')
				 WHERE id = ? AND user_id = ?`
			)
			.bind(...values(r), id, userId)
			.run();
		if (!meta.changes) return error('Recipe not found', 404);
	}
	await writeChildren(db, userId, id, r);
	return json({ id }, req.method === 'POST' ? 201 : 200);
}

async function remove(env: ImageEnv, userId: number, id: number) {
	if (!(await owns(env.DB, userId, id))) return error('Recipe not found', 404);
	await dropImages(env, id);
	await env.DB.prepare('DELETE FROM recipes WHERE id = ?').bind(id).run();
	return new Response(null, { status: 204 });
}

/** /api/tags, /api/categories, /api/recipes[/:id[/rating|/cooked[/:date]]] */
export async function handleRecipes(req: Request, env: ImageEnv, path: string) {
	const db = env.DB;
	const user = await currentUser(req, db);
	if (!user) return error('Not logged in', 401);
	const m = req.method;
	if (path === '/api/tags' && m === 'GET') return tags(db, user.id);
	if (path === '/api/categories' && m === 'GET') return json(await categories(db, user.id));
	const route = path.match(/^\/api\/recipes(?:\/(\d+)(?:\/(rating|cooked)(?:\/([\d-]{10}))?)?)?$/);
	if (!route) return error('Not found', 404);
	const [, rawId, what, date] = route;
	const id = rawId ? Number(rawId) : null;
	if (what && id !== null) return handleCooking(req, db, user.id, id, what, date);
	if (id === null && m === 'GET') return list(req, db, user.id);
	if (id === null && m === 'POST') return save(req, db, user.id, null);
	if (id !== null && m === 'GET') return get(db, user.id, id);
	if (id !== null && m === 'PUT') return save(req, db, user.id, id);
	if (id !== null && m === 'DELETE') return remove(env, user.id, id);
	return error('Not found', 404);
}
