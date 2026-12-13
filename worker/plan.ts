// /api/plan: my recipes on days. GET ?from&to, POST, DELETE /:id.
import { currentUser } from './auth';
import { isDay } from './cooking';
import { error, json } from './http';
import { isServings } from './shopping';

async function list(db: D1Database, userId: number, from: string, to: string) {
	const { results } = await db
		.prepare(
			`SELECT p.id, p.day, p.recipe_id, p.servings, p.listed, r.title
			 FROM plan p JOIN recipes r ON r.id = p.recipe_id
			 WHERE p.user_id = ? AND p.day BETWEEN ? AND ? ORDER BY p.day, p.id`
		)
		.bind(userId, from, to)
		.all<{ listed: number }>();
	return json(results.map((r) => ({ ...r, listed: !!r.listed })));
}

async function put(db: D1Database, userId: number, body: Record<string, unknown>) {
	const { day, recipe, servings = null } = body;
	if (!isDay(day) || !Number.isInteger(recipe) || !isServings(servings))
		return error('Give a day (YYYY-MM-DD), a recipe and whole servings', 400);
	// The SELECT is the ownership check. The same dish on the same day again: new servings.
	const { meta } = await db
		.prepare(
			`INSERT INTO plan (user_id, recipe_id, day, servings)
			 SELECT user_id, id, ?, ? FROM recipes WHERE id = ? AND user_id = ?
			 ON CONFLICT DO UPDATE SET servings = excluded.servings`
		)
		.bind(day, servings, recipe, userId)
		.run();
	return meta.changes ? json({ ok: true }, 201) : error('Recipe not found', 404);
}

export async function handlePlan(req: Request, db: D1Database, path: string) {
	const user = await currentUser(req, db);
	if (!user) return error('Not logged in', 401);
	if (path === '/api/plan' && req.method === 'GET') {
		const p = new URL(req.url).searchParams;
		const [from, to] = [p.get('from'), p.get('to')];
		return isDay(from) && isDay(to)
			? list(db, user.id, from, to)
			: error('Give the days from and to', 400);
	}
	if (path === '/api/plan' && req.method === 'POST')
		return put(
			db,
			user.id,
			((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>
		);
	const id = path.match(/^\/api\/plan\/(\d+)$/)?.[1];
	if (id && req.method === 'DELETE') {
		await db
			.prepare('DELETE FROM plan WHERE id = ? AND user_id = ?')
			.bind(Number(id), user.id)
			.run();
		return new Response(null, { status: 204 });
	}
	return error('Not found', 404);
}
