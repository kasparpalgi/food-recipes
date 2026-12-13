// /api/household: the people I share recipes with. GET; POST /invites, DELETE /invites/:id;
// POST /invite (what a link is for, no login needed), POST /join; DELETE /members/:id.
import { MEMBERS } from './access';
import { currentUser, isEmail, readEmail, type AuthEnv, type User } from './auth';
import { newToken } from './crypto';
import { error, json } from './http';
import { findInvite, invite } from './invite';

async function show(db: D1Database, userId: number) {
	const [members, invites] = await db.batch([
		db.prepare(`SELECT id, email FROM users WHERE id IN (${MEMBERS}) ORDER BY id`).bind(userId),
		db
			.prepare(
				`SELECT id, email FROM invites WHERE user_id IN (${MEMBERS}) AND expires_at > ? ORDER BY id`
			)
			.bind(userId, Date.now())
	]);
	return json({ members: members.results, invites: invites.results });
}

async function join(db: D1Database, user: User, token: string) {
	const found = await findInvite(db, token);
	if (!found) return error('This invitation has expired or was already used', 404);
	if (found.email.toLowerCase() !== user.email.toLowerCase())
		return error(`This invitation is for ${found.email}`, 403);
	await db.batch([
		db
			.prepare(
				'UPDATE users SET household = (SELECT household FROM users WHERE id = ?) WHERE id = ?'
			)
			.bind(found.user_id, user.id),
		db.prepare('DELETE FROM invites WHERE id = ?').bind(found.id)
	]);
	return show(db, user.id);
}

export async function handleHousehold(req: Request, env: AuthEnv, path: string) {
	const db = env.DB;
	const route = `${req.method} ${path.slice('/api/household'.length)}`;
	const body = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
	const token = typeof body.token === 'string' ? body.token : '';

	if (route === 'POST /invite') {
		const found = await findInvite(db, token);
		return found
			? json({ email: found.email, from: found.from, known: !!found.known })
			: error('This invitation has expired or was already used', 404);
	}

	const user = await currentUser(req, db);
	if (!user) return error('Not logged in', 401);
	if (route === 'GET ') return show(db, user.id);
	if (route === 'POST /join') return join(db, user, token);
	if (route === 'POST /invites') {
		const email = readEmail(body.email);
		if (!isEmail(email)) return error('Enter a valid email', 400);
		return (await invite(env, user, email, new URL(req.url).origin)) ?? show(db, user.id);
	}

	const [, what, id] = route.match(/^DELETE \/(invites|members)\/(\d+)$/) ?? [];
	if (!id) return error('Not found', 404);
	// Leaving (or being removed) is a move to a household of one's own; recipes go along.
	const change =
		what === 'invites'
			? db
					.prepare(`DELETE FROM invites WHERE id = ? AND user_id IN (${MEMBERS})`)
					.bind(Number(id), user.id)
			: db
					.prepare(`UPDATE users SET household = ? WHERE id = ? AND id IN (${MEMBERS})`)
					.bind(newToken(), Number(id), user.id);
	await change.run();
	return show(db, user.id);
}
