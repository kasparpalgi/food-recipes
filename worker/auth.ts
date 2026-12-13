// /api/auth/*: sign up, log in, log out, who am I. Bearer tokens (works for web and Tauri).
import { hashPassword, newToken, sha256, verifyPassword } from './crypto';

export type User = { id: number; email: string };
const SESSION_DAYS = 90;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const json = (body: unknown, status = 200) => Response.json(body, { status });
const error = (message: string, status: number) => json({ error: message }, status);

async function readCredentials(req: Request) {
	const body = (await req.json().catch(() => null)) as { email?: unknown; password?: unknown };
	const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
	const password = typeof body?.password === 'string' ? body.password : '';
	return { email, password };
}

const bearer = (req: Request) => req.headers.get('Authorization')?.match(/^Bearer (\w+)$/)?.[1];

async function startSession(db: D1Database, user: User): Promise<Response> {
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
			`SELECT u.id, u.email FROM sessions s JOIN users u ON u.id = s.user_id
			 WHERE s.token_hash = ? AND s.expires_at > ?`
		)
		.bind(await sha256(token), Date.now())
		.first<User>();
}

export async function handleAuth(req: Request, db: D1Database, action: string): Promise<Response> {
	if (action === 'me' && req.method === 'GET') {
		const user = await currentUser(req, db);
		return user ? json({ user }) : error('Not logged in', 401);
	}
	if (req.method !== 'POST') return error('Not found', 404);

	if (action === 'signup') {
		const { email, password } = await readCredentials(req);
		if (!EMAIL.test(email) || email.length > 254) return error('Enter a valid email', 400);
		if (password.length < 8 || password.length > 200)
			return error('Password must be 8–200 characters', 400);
		const row = await db
			.prepare(
				'INSERT INTO users (email, pass_hash) VALUES (?, ?) ON CONFLICT DO NOTHING RETURNING id'
			)
			.bind(email, await hashPassword(password))
			.first<{ id: number }>();
		if (!row) return error('That email already has an account', 409);
		return startSession(db, { id: row.id, email });
	}

	if (action === 'login') {
		const { email, password } = await readCredentials(req);
		const row = await db
			.prepare('SELECT id, email, pass_hash FROM users WHERE email = ?')
			.bind(email)
			.first<User & { pass_hash: string }>();
		if (!row || !(await verifyPassword(password, row.pass_hash)))
			return error('Wrong email or password', 401);
		return startSession(db, { id: row.id, email: row.email });
	}

	if (action === 'logout') {
		const token = bearer(req);
		if (token)
			await db
				.prepare('DELETE FROM sessions WHERE token_hash = ?')
				.bind(await sha256(token))
				.run();
		return new Response(null, { status: 204 });
	}

	return error('Not found', 404);
}
