// /api/household: my homes, and who is in the one I have open. GET; POST { name } makes one, PUT
// renames it, PUT /shops { shops } picks its shops, POST /recipes adds all of mine to it; POST /invites, DELETE /invites/:id; POST /invite
// (what a link is for, no login needed), POST /join; DELETE /members/:id.
// All but /invite answer with the home to show from now on.
import { isShopSet, type ShopSet } from '../src/lib/shops';
import { MEMBERS, OPEN_HOME } from './access';
import { currentUser, isEmail, readEmail, type AuthEnv, type User } from './auth';
import { addMyRecipes, createHome, leaveHome } from './homes';
import { error, json } from './http';
import { findInvite, invite } from './invite';

async function show(db: D1Database, userId: number, wanted: number) {
	const { home } = (await db
		.prepare(`SELECT ${OPEN_HOME} AS home FROM users u WHERE u.id = ?`)
		.bind(wanted, userId)
		.first<{ home: number }>())!;
	const [homes, members, invites, elsewhere] = await db.batch([
		db
			.prepare(
				`SELECT h.id, h.name, h.shops FROM homes h JOIN members m ON m.home_id = h.id
				 WHERE m.user_id = ? ORDER BY h.id`
			)
			.bind(userId),
		db.prepare(`SELECT id, email FROM users WHERE id IN (${MEMBERS}) ORDER BY id`).bind(home),
		db
			.prepare('SELECT id, email FROM invites WHERE home_id = ? AND expires_at > ? ORDER BY id')
			.bind(home, Date.now()),
		db
			.prepare(
				`SELECT COUNT(*) AS n FROM recipes WHERE user_id = ? AND visibility = 'homes'
				 AND id NOT IN (SELECT recipe_id FROM recipe_homes WHERE home_id = ?)`
			)
			.bind(userId, home)
	]);
	const all = homes.results as { id: number; name: string; shops: ShopSet }[];
	return json({
		home,
		homes: all.map(({ id, name }) => ({ id, name })),
		shops: all.find((h) => h.id === home)?.shops,
		members: members.results,
		invites: invites.results,
		elsewhere: (elsewhere.results[0] as { n: number }).n
	});
}

async function join(db: D1Database, user: User, token: string) {
	const found = await findInvite(db, token);
	if (!found) return error('This invitation has expired or was already used', 404);
	if (found.email.toLowerCase() !== user.email.toLowerCase())
		return error('This invitation is for {email}', 403, { email: found.email });
	await db.batch([
		db
			.prepare('INSERT OR IGNORE INTO members (home_id, user_id) VALUES (?, ?)')
			.bind(found.home_id, user.id),
		db.prepare('DELETE FROM invites WHERE id = ?').bind(found.id)
	]);
	return show(db, user.id, found.home_id);
}

async function remove(db: D1Database, user: User, id: number) {
	const who = await db
		.prepare(`SELECT id, email FROM users WHERE id = ? AND id IN (${MEMBERS})`)
		.bind(id, user.home)
		.first<{ id: number; email: string }>();
	const refusal = who && (await leaveHome(db, who, user.home));
	return refusal ?? show(db, user.id, user.home);
}

export async function handleHousehold(req: Request, env: AuthEnv, path: string) {
	const db = env.DB;
	const route = `${req.method} ${path.slice('/api/household'.length)}`;
	const body = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
	const token = typeof body.token === 'string' ? body.token : '';

	if (route === 'POST /invite') {
		const found = await findInvite(db, token);
		return found
			? json({ email: found.email, from: found.from, home: found.home, known: !!found.known })
			: error('This invitation has expired or was already used', 404);
	}

	const user = await currentUser(req, db);
	if (!user) return error('Not logged in', 401);
	if (route === 'GET ') return show(db, user.id, user.home);
	if (route === 'POST /join') return join(db, user, token);
	if (route === 'POST /invites') {
		const email = readEmail(body.email);
		if (!isEmail(email)) return error('Enter a valid email', 400);
		return (await invite(env, user, email, req)) ?? show(db, user.id, user.home);
	}
	if (route === 'POST ' || route === 'PUT ') {
		const name = typeof body.name === 'string' ? body.name.trim().slice(0, 40) : '';
		if (!name) return error('Give the home a name', 400);
		if (req.method === 'POST') return show(db, user.id, await createHome(db, user, name));
		await db.prepare('UPDATE homes SET name = ? WHERE id = ?').bind(name, user.home).run();
		return show(db, user.id, user.home);
	}
	if (route === 'PUT /shops') {
		if (!isShopSet(body.shops)) return error('Not found', 404);
		await db.prepare('UPDATE homes SET shops = ? WHERE id = ?').bind(body.shops, user.home).run();
		return show(db, user.id, user.home);
	}
	if (route === 'POST /recipes') {
		await addMyRecipes(db, user.id, user.home);
		return show(db, user.id, user.home);
	}

	const [, what, id] = route.match(/^DELETE \/(invites|members)\/(\d+)$/) ?? [];
	if (!id) return error('Not found', 404);
	if (what === 'members') return remove(db, user, Number(id));
	await db
		.prepare('DELETE FROM invites WHERE id = ? AND home_id = ?')
		.bind(Number(id), user.home)
		.run();
	return show(db, user.id, user.home);
}
