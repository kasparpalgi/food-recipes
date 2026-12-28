// /api/prices: where the home buys each food, what it costs and when that was set. GET, and PUT
// { key, product, shop, cents, per }, which replaces the food's price, or forgets it when all are empty.
import { measure } from '../src/lib/amounts';
import type { Price } from '../src/lib/cost';
import { currentUser } from './auth';
import { error, json } from './http';

async function show(db: D1Database, home: number) {
	const sql =
		'SELECT key, product, shop, cents, per, at FROM prices WHERE home_id = ? ORDER BY key';
	return json((await db.prepare(sql).bind(home).all<Price>()).results);
}

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function handlePrices(req: Request, db: D1Database) {
	const user = await currentUser(req, db);
	if (!user) return error('Not logged in', 401);
	if (req.method === 'GET') return show(db, user.home);
	if (req.method !== 'PUT') return error('Not found', 404);

	const body = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
	const key = text(body.key, 300);
	const product = text(body.product, 80);
	const shop = text(body.shop, 40);
	const cents = (body.cents ?? null) as number | null;
	const per = cents === null ? '' : text(body.per, 40);
	if (!key) return error('Not found', 404);
	if (cents !== null && !(Number.isInteger(cents) && cents >= 0 && cents <= 1_000_000))
		return error('Write the price in euros, like 1,99', 400);
	if (cents !== null && !measure(per))
		return error('Write what the price is for, like 1 kg or 10', 400);

	await (
		product || shop || cents !== null
			? db
					.prepare(
						`INSERT INTO prices (home_id, key, product, shop, cents, per, at)
						 VALUES (?, ?, ?, ?, ?, ?, datetime('now')) ON CONFLICT DO UPDATE SET
						 product = excluded.product, shop = excluded.shop, cents = excluded.cents, per = excluded.per, at = excluded.at`
					)
					.bind(user.home, key, product, shop, cents, per)
			: db.prepare('DELETE FROM prices WHERE home_id = ? AND key = ?').bind(user.home, key)
	).run();
	return show(db, user.home);
}
