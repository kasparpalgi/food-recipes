// /api/plan: the home's recipes on days. GET ?from&to, POST, DELETE /:id.
// GET also has the dishes made on those days ("I made it"), planned or not.
import { MEMBERS, VISIBLE } from './access';
import { currentUser } from './auth';
import { isDay } from './cooking';
import { error, json } from './http';
import { isServings } from './shopping';

type Day = { day: string; recipe_id: number; title: string };
type Plan = Day & { id: number; servings: number | null; listed: number };

async function list(db: D1Database, home: number, me: number, from: string, to: string) {
	const [planned, made] = await db.batch<Plan>([
		db
			.prepare(
				// Without r.servings it is how many times to make it (shopping.ts), not for how many.
				`SELECT p.id, p.day, p.recipe_id, IIF(r.servings, p.servings, NULL) AS servings, p.listed, r.title
				 FROM plan p JOIN recipes r ON r.id = p.recipe_id
				 WHERE p.home_id = ? AND p.day BETWEEN ? AND ? AND ${VISIBLE}
				 ORDER BY p.day, p.id`
			)
			.bind(home, from, to, me),
		db
			.prepare(
				`SELECT DISTINCT c.cooked_on AS day, c.recipe_id, r.title
				 FROM cooked c JOIN recipes r ON r.id = c.recipe_id
				 WHERE c.user_id IN (${MEMBERS}) AND c.cooked_on BETWEEN ? AND ? AND ${VISIBLE}`
			)
			.bind(home, from, to, me)
	]);
	const key = (d: Day) => `${d.day} ${d.recipe_id}`;
	const wasMade = new Set(made.results.map(key));
	const wasPlanned = new Set(planned.results.map(key));
	// Made but not planned: id null, as there is no plan to take it off.
	const unplanned = made.results
		.filter((d) => !wasPlanned.has(key(d)))
		.map(({ day, recipe_id, title }) => ({
			id: null,
			day,
			recipe_id,
			title,
			servings: null,
			listed: false,
			made: true
		}));
	return json(
		[
			...planned.results.map((p) => ({ ...p, listed: !!p.listed, made: wasMade.has(key(p)) })),
			...unplanned
		].sort((a, b) => a.day.localeCompare(b.day))
	);
}

async function put(db: D1Database, home: number, me: number, body: Record<string, unknown>) {
	const { day, recipe, servings = null } = body;
	if (!isDay(day) || !Number.isInteger(recipe) || !isServings(servings))
		return error('Give a day (YYYY-MM-DD), a recipe and servings', 400);
	// The SELECT checks that I may see the recipe. The same dish on the same day again: new servings.
	const { meta } = await db
		.prepare(
			`INSERT INTO plan (home_id, recipe_id, day, servings)
			 SELECT ?, r.id, ?, ? FROM recipes r WHERE r.id = ? AND ${VISIBLE}
			 ON CONFLICT DO UPDATE SET servings = excluded.servings`
		)
		.bind(home, day, servings, recipe, me)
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
			? list(db, user.home, user.id, from, to)
			: error('Give the days from and to', 400);
	}
	if (path === '/api/plan' && req.method === 'POST')
		return put(
			db,
			user.home,
			user.id,
			((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>
		);
	const id = path.match(/^\/api\/plan\/(\d+)$/)?.[1];
	if (id && req.method === 'DELETE') {
		await db
			.prepare('DELETE FROM plan WHERE id = ? AND home_id = ?')
			.bind(Number(id), user.home)
			.run();
		return new Response(null, { status: 204 });
	}
	return error('Not found', 404);
}
