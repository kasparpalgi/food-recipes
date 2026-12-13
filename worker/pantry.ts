// /api/pantry: what the logged-in user has at home. GET, POST { text, expires, always },
// PUT and DELETE /:id. Every change answers with the whole list.
import { currentUser } from './auth';
import { isDay } from './cooking';
import { mergeLines, shoppingLines } from './foods';
import { error, json } from './http';
import { parseIngredient } from './ingredients';

async function show(db: D1Database, userId: number) {
	const { results } = await db
		.prepare(
			`SELECT id, name, amount, always, expires FROM pantry WHERE user_id = ?
			 ORDER BY expires IS NULL, expires, name COLLATE NOCASE`
		)
		.bind(userId)
		.all<{ always: number }>();
	return json(results.map((r) => ({ ...r, always: !!r.always })));
}

/** The foods I always have, by key: a recipe doesn't put them on the shopping list. */
export async function alwaysHave(db: D1Database, userId: number) {
	const { results } = await db
		.prepare('SELECT key FROM pantry WHERE user_id = ? AND always')
		.bind(userId)
		.all<{ key: string }>();
	return new Set(results.map((r) => r.key));
}

export async function handlePantry(req: Request, db: D1Database, path: string) {
	const user = await currentUser(req, db);
	if (!user) return error('Not logged in', 401);
	const m = req.method;
	const id = Number(path.match(/^\/api\/pantry\/(\d+)$/)?.[1] ?? 0);
	if (!id && path !== '/api/pantry') return error('Not found', 404);

	if (!id && m === 'GET') return show(db, user.id);
	if (id && m === 'DELETE') {
		await db.prepare('DELETE FROM pantry WHERE id = ? AND user_id = ?').bind(id, user.id).run();
		return show(db, user.id);
	}
	if (m !== (id ? 'PUT' : 'POST')) return error('Not found', 404);

	const body = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
	const always = body.always ? 1 : 0;
	const expires = body.expires || null;
	if (expires !== null && !isDay(expires)) return error('Give the day as YYYY-MM-DD', 400);

	if (id) {
		const { meta } = await db
			.prepare('UPDATE pantry SET always = ?, expires = ? WHERE id = ? AND user_id = ?')
			.bind(always, expires, id, user.id)
			.run();
		return meta.changes ? show(db, user.id) : error('Not in the pantry', 404);
	}

	const text = typeof body.text === 'string' ? body.text.trim().slice(0, 300) : '';
	const foods = mergeLines(shoppingLines(parseIngredient(text))).filter((f) => f.name);
	if (!foods.length) return error('Write what you have', 400);
	await db.batch(
		foods.map((f) =>
			db
				.prepare(
					// The same food again is a new pack: its amount and day replace the old ones.
					`INSERT INTO pantry (user_id, key, name, amount, always, expires) VALUES (?, ?, ?, ?, ?, ?)
					 ON CONFLICT DO UPDATE SET amount = excluded.amount, expires = excluded.expires,
					 always = max(always, excluded.always)`
				)
				.bind(user.id, f.key, f.name, f.amount, always, expires)
		)
	);
	return show(db, user.id);
}
