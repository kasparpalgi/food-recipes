// /api/recipes: list, get, create, update, delete. Only ever the logged-in user's own:
// someone else's recipe answers 404, the same as one that does not exist.
import { readFilters } from '../src/lib/filters';
import { currentUser } from './auth';
import { cookingOf, handleCooking } from './cooking';
import { error, json } from './http';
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

/** Every tag on at least one of my recipes, for the filter chips. */
async function tags(db: D1Database, userId: number) {
	const { results } = await db
		.prepare(
			`SELECT name FROM tags t WHERE user_id = ?
			 AND EXISTS (SELECT 1 FROM recipe_tags rt WHERE rt.tag_id = t.id) ORDER BY name`
		)
		.bind(userId)
		.all<{ name: string }>();
	return json(results.map((r) => r.name));
}

async function get(db: D1Database, userId: number, id: number) {
	const recipe = await db
		.prepare(`SELECT r.*, ${TAGS} FROM recipes r WHERE r.id = ? AND r.user_id = ?`)
		.bind(id, userId)
		.first<Row>();
	if (!recipe) return error('Recipe not found', 404);
	const { results: ingredients } = await db
		.prepare(
			'SELECT amount, unit, food, note FROM ingredients WHERE recipe_id = ? ORDER BY position'
		)
		.bind(id)
		.all();
	delete recipe.user_id;
	return json({ ...withTags(recipe), ingredients, ...(await cookingOf(db, userId, id)) });
}

const FIELDS = [
	'title',
	'description',
	'servings',
	'prep_min',
	'cook_min',
	'source_url',
	'image_url',
	'steps',
	'notes'
] as const;
const values = (r: RecipeInput) => FIELDS.map((f) => r[f]);

/** Replaces a recipe's ingredients and tags. Call only after the ownership check. */
async function writeChildren(db: D1Database, userId: number, id: number, r: RecipeInput) {
	await db.batch([
		db.prepare('DELETE FROM ingredients WHERE recipe_id = ?').bind(id),
		db.prepare('DELETE FROM recipe_tags WHERE recipe_id = ?').bind(id),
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
	if (typeof r === 'string') return error(r, 400);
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

async function remove(db: D1Database, userId: number, id: number) {
	const { meta } = await db
		.prepare('DELETE FROM recipes WHERE id = ? AND user_id = ?')
		.bind(id, userId)
		.run();
	return meta.changes ? new Response(null, { status: 204 }) : error('Recipe not found', 404);
}

/** /api/tags, /api/recipes[/:id[/rating|/cooked[/:date]]] */
export async function handleRecipes(req: Request, db: D1Database, path: string) {
	const user = await currentUser(req, db);
	if (!user) return error('Not logged in', 401);
	const m = req.method;
	if (path === '/api/tags' && m === 'GET') return tags(db, user.id);
	const route = path.match(/^\/api\/recipes(?:\/(\d+)(?:\/(rating|cooked)(?:\/([\d-]{10}))?)?)?$/);
	if (!route) return error('Not found', 404);
	const [, rawId, what, date] = route;
	const id = rawId ? Number(rawId) : null;
	if (what && id !== null) return handleCooking(req, db, user.id, id, what, date);
	if (id === null && m === 'GET') return list(req, db, user.id);
	if (id === null && m === 'POST') return save(req, db, user.id, null);
	if (id !== null && m === 'GET') return get(db, user.id, id);
	if (id !== null && m === 'PUT') return save(req, db, user.id, id);
	if (id !== null && m === 'DELETE') return remove(db, user.id, id);
	return error('Not found', 404);
}
