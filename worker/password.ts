// Checking a password, with the limit: 5 wrong ones in a row for an email, then 15 minutes' wait.
import { verifyPassword } from './crypto';
import { error } from './http';

const MAX_FAILS = 5;
const WAIT = 15 * 60_000;
// Checked when the email has no account: a quicker answer would tell which emails have one.
const NOBODY = `pbkdf2$100000$${'A'.repeat(22)}==$${'A'.repeat(43)}=`;

/** What is wrong with a new password, or null. */
export const badPassword = (p: string) =>
	p.length < 8 || p.length > 200 ? 'Password must be 8–200 characters' : null;

export const clearFails = (db: D1Database, email: string) =>
	db.prepare('DELETE FROM login_fails WHERE email = ?').bind(email);

/** The account the password opens, or the refusal to send back. */
export async function checkPassword(db: D1Database, email: string, password: string) {
	if (email.length > 254) return error('Wrong email or password', 401);
	// Counted before checking, so guesses sent at the same time can't slip past the limit.
	const now = Date.now();
	const [, counted] = await db.batch<{ fails: number }>([
		db.prepare('DELETE FROM login_fails WHERE last_at <= ?').bind(now - WAIT),
		db
			.prepare(
				`INSERT INTO login_fails (email, last_at) VALUES (?, ?) ON CONFLICT DO UPDATE SET
				 last_at = CASE WHEN fails >= ${MAX_FAILS} THEN last_at ELSE excluded.last_at END,
				 fails = fails + 1 RETURNING fails`
			)
			.bind(email, now)
	]);
	if (counted.results[0].fails > MAX_FAILS)
		return error('Too many wrong passwords. Wait 15 minutes, or reset it by email.', 429);

	const row = await db
		.prepare('SELECT id, email, pass_hash FROM users WHERE email = ?')
		.bind(email)
		.first<{ id: number; email: string; pass_hash: string }>();
	const ok = await verifyPassword(password, row?.pass_hash ?? NOBODY);
	if (!row || !ok) return error('Wrong email or password', 401);
	await clearFails(db, email).run();
	return { id: row.id, email: row.email };
}
