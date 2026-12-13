// Forgotten password: a link by email that works once, for an hour.
import { newToken, sha256 } from './crypto';
import { sendMail, type MailEnv } from './mail';

const HOUR = 3_600_000;
const MAX_OPEN = 3; // links per account at a time, so nobody can flood an inbox

/** Sends the link if the email has an account. Run it after answering: the answer must not tell. */
export async function sendReset(env: MailEnv & { DB: D1Database }, email: string, origin: string) {
	const token = newToken();
	const now = Date.now();
	const [, added] = await env.DB.batch([
		env.DB.prepare('DELETE FROM resets WHERE expires_at <= ?').bind(now),
		env.DB.prepare(
			`INSERT INTO resets (token_hash, user_id, expires_at)
			 SELECT ?, u.id, ? FROM users u WHERE u.email = ?
			 AND (SELECT COUNT(*) FROM resets WHERE user_id = u.id) < ${MAX_OPEN}`
		).bind(await sha256(token), now + HOUR, email)
	]);
	if (!added.meta.changes) return;
	// After #, so the token never reaches a server log.
	await sendMail(
		env,
		email,
		'Set a new password for Retseptid',
		`Set a new password here:\n\n${origin}/reset#${token}\n\n` +
			`The link works once, for an hour. If you didn't ask for it, ignore this email.`
	);
}

/** Uses the link up. The account it was for, or null. */
export const takeReset = async (db: D1Database, token: string) =>
	db
		.prepare(
			`DELETE FROM resets WHERE token_hash = ? AND expires_at > ?
			 RETURNING user_id AS id, (SELECT email FROM users WHERE id = user_id) AS email`
		)
		.bind(await sha256(token), Date.now())
		.first<{ id: number; email: string }>();
