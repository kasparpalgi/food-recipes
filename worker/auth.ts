// /api/auth/*: sign up, log in, log out, who am I, change or reset the password.
// Bearer tokens (works for web and Tauri).
import { OPEN_HOME } from './access';
import { siteKey, solved, type CaptchaEnv } from './captcha';
import { hashPassword, newToken, sha256 } from './crypto';
import { createHome } from './homes';
import { error, json } from './http';
import { findInvite } from './invite';
import type { MailEnv } from './mail';
import { badPassword, checkPassword, clearFails } from './password';
import { sendReset, takeReset } from './reset';

export type Account = { id: number; email: string };
/** home: the one open on their device, which names it in X-Home. Always one they are in. */
export type User = Account & { home: number };
export type AuthEnv = MailEnv & CaptchaEnv & { DB: D1Database };
const SESSION_DAYS = 90;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const readEmail = (v: unknown) => (typeof v === 'string' ? v.trim().toLowerCase() : '');
export const isEmail = (email: string) => EMAIL.test(email) && email.length <= 254;

const bearer = (req: Request) => req.headers.get('Authorization')?.match(/^Bearer (\w+)$/)?.[1];

async function startSession(db: D1Database, user: Account): Promise<Response> {
	const token = newToken();
	const expires = Date.now() + SESSION_DAYS * 86_400_000;
	await db.batch([
		db
			.prepare('DELETE FROM sessions WHERE user_id = ? AND expires_at < ?')
			.bind(user.id, Date.now()),
		db
			.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
			.bind(await sha256(token), user.id, expires)
	]);
	return json({ token, user });
}

/** The logged-in user for a request, or null. Use it to guard every private endpoint. */
export async function currentUser(req: Request, db: D1Database): Promise<User | null> {
	const token = bearer(req);
	if (!token) return null;
	return db
		.prepare(
			`SELECT u.id, u.email, ${OPEN_HOME} AS home FROM sessions s JOIN users u ON u.id = s.user_id
			 WHERE s.token_hash = ? AND s.expires_at > ?`
		)
		.bind(Number(req.headers.get('X-Home')) || 0, await sha256(token), Date.now())
		.first<User>();
}

/** Saves the password, logs out every device and cancels any reset links. */
async function setPassword(db: D1Database, user: Account, password: string) {
	await db.batch([
		db
			.prepare('UPDATE users SET pass_hash = ? WHERE id = ?')
			.bind(await hashPassword(password), user.id),
		db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(user.id),
		db.prepare('DELETE FROM resets WHERE user_id = ?').bind(user.id),
		clearFails(db, user.email)
	]);
	return startSession(db, user);
}

/** A new database: nobody to log in as yet, so the login page opens on sign up. */
const isOpen = async (db: D1Database) => !(await db.prepare('SELECT 1 FROM users LIMIT 1').first());

async function signUp(env: AuthEnv, req: Request, body: Record<string, unknown>) {
	const db = env.DB;
	const typed = readEmail(body.email);
	const password = typeof body.password === 'string' ? body.password : '';
	// Anyone may sign up; an invitation also puts them in its home, and proves the address, so it
	// needs no CAPTCHA.
	const invite = await findInvite(db, typeof body.token === 'string' ? body.token : '');
	if (!invite && !(await solved(env, req, body.captcha)))
		return error('Tick the box that shows you are not a robot, then try again', 400);
	const email = invite?.email ?? typed;
	const bad = isEmail(email) ? badPassword(password) : 'Enter a valid email';
	if (bad) return error(bad, 400);
	const [added] = await db.batch<{ id: number }>([
		db
			.prepare(
				'INSERT INTO users (email, pass_hash) VALUES (?, ?) ON CONFLICT DO NOTHING RETURNING id'
			)
			.bind(email, await hashPassword(password)),
		// Both only if the account was made just now.
		db
			.prepare(
				`INSERT INTO members (home_id, user_id)
				 SELECT i.home_id, u.id FROM invites i, users u WHERE i.id = ? AND u.email = ? AND changes() > 0`
			)
			.bind(invite?.id ?? null, email),
		db.prepare('DELETE FROM invites WHERE id = ? AND changes() > 0').bind(invite?.id ?? null)
	]);
	const id = added.results[0]?.id;
	if (!id) return error('That email already has an account', 409);
	if (!invite) await createHome(db, { id, email });
	return startSession(db, { id, email });
}

export async function handleAuth(
	req: Request,
	env: AuthEnv,
	ctx: ExecutionContext,
	action: string
): Promise<Response> {
	const db = env.DB;
	if (req.method === 'GET') {
		if (action === 'signup') return json({ open: await isOpen(db), captcha: siteKey(env) });
		const user = action === 'me' && (await currentUser(req, db));
		return user ? json({ user }) : error('Not logged in', 401);
	}
	if (req.method !== 'POST') return error('Not found', 404);
	const body = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
	const email = readEmail(body.email);
	const password = typeof body.password === 'string' ? body.password : '';
	const token = typeof body.token === 'string' ? body.token : '';

	if (action === 'signup') return signUp(env, req, body);

	if (action === 'login') {
		const user = await checkPassword(db, email, password);
		return user instanceof Response ? user : startSession(db, user);
	}

	if (action === 'logout') {
		const session = bearer(req);
		if (session)
			await db
				.prepare('DELETE FROM sessions WHERE token_hash = ?')
				.bind(await sha256(session))
				.run();
		return new Response(null, { status: 204 });
	}

	if (action === 'forgot') {
		ctx.waitUntil(sendReset(env, email, req));
		return new Response(null, { status: 204 });
	}

	if (action === 'reset' || action === 'password') {
		const bad = badPassword(password);
		if (bad) return error(bad, 400);
		if (action === 'reset') {
			const user = await takeReset(db, token);
			return user
				? setPassword(db, user, password)
				: error('This link has expired or was already used. Ask for a new one.', 400);
		}
		const me = await currentUser(req, db);
		if (!me) return error('Not logged in', 401);
		const current = typeof body.current === 'string' ? body.current : '';
		const checked = await checkPassword(db, me.email, current);
		// Not 401: the session is fine, only the typed password is not.
		if (checked instanceof Response)
			return checked.status === 401 ? error('Your current password is wrong', 400) : checked;
		return setPassword(db, me, password);
	}

	return error('Not found', 404);
}
