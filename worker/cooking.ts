// A recipe's stars and the days it was made: /api/recipes/:id/rating and /cooked[/:date].
// Only on recipes of the user's household; anyone else's answers 404.
import { VISIBLE } from './access';
import { error, json } from './http';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** YYYY-MM-DD that is a real day. */
export function isDay(v: unknown): v is string {
	if (typeof v !== 'string' || !DATE.test(v)) return false;
	const d = new Date(v + 'T00:00:00Z');
	return !isNaN(d.getTime()) && d.toISOString().startsWith(v);
}

/** A real day, and not later than tomorrow (time zones). */
export const isCookDate = (v: unknown): v is string =>
	isDay(v) && Date.parse(v) <= Date.now() + 86_400_000;

const sees = async (db: D1Database, userId: number, id: number) =>
	!!(await db
		.prepare(`SELECT 1 FROM recipes r WHERE r.id = ? AND ${VISIBLE}`)
		.bind(id, userId)
		.first());

/** The stars and made-on days for the recipe page. */
export async function cookingOf(db: D1Database, userId: number, id: number) {
	const [stars, days] = await db.batch<{ stars?: number; cooked_on?: string }>([
		db.prepare('SELECT stars FROM ratings WHERE user_id = ? AND recipe_id = ?').bind(userId, id),
		db
			.prepare(
				'SELECT cooked_on FROM cooked WHERE user_id = ? AND recipe_id = ? ORDER BY cooked_on DESC'
			)
			.bind(userId, id)
	]);
	return {
		stars: stars.results[0]?.stars ?? null,
		cooked: days.results.map((r) => r.cooked_on!)
	};
}

export async function handleCooking(
	req: Request,
	db: D1Database,
	userId: number,
	id: number,
	what: string,
	date: string | undefined
) {
	if (!(await sees(db, userId, id))) return error('Recipe not found', 404);
	const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

	if (what === 'rating' && req.method === 'PUT' && !date) {
		const stars = body?.stars ?? null;
		if (stars === null) {
			await db
				.prepare('DELETE FROM ratings WHERE user_id = ? AND recipe_id = ?')
				.bind(userId, id)
				.run();
		} else if (Number.isInteger(stars) && (stars as number) >= 1 && (stars as number) <= 5) {
			await db
				.prepare(
					'INSERT INTO ratings (user_id, recipe_id, stars) VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET stars = excluded.stars'
				)
				.bind(userId, id, stars)
				.run();
		} else return error('Stars must be 1 to 5, or null to clear', 400);
		return json(await cookingOf(db, userId, id));
	}

	if (what === 'cooked' && req.method === 'POST' && !date) {
		if (!isCookDate(body?.on)) return error('Give the day as YYYY-MM-DD, not in the future', 400);
		await db
			.prepare('INSERT OR IGNORE INTO cooked (user_id, recipe_id, cooked_on) VALUES (?, ?, ?)')
			.bind(userId, id, body.on)
			.run();
		return json(await cookingOf(db, userId, id), 201);
	}

	if (what === 'cooked' && req.method === 'DELETE' && date) {
		await db
			.prepare('DELETE FROM cooked WHERE user_id = ? AND recipe_id = ? AND cooked_on = ?')
			.bind(userId, id, date)
			.run();
		return json(await cookingOf(db, userId, id));
	}
	return error('Not found', 404);
}
