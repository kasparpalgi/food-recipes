// Invitations by email: the link proves the address is yours and puts you in the household.
import { newToken, sha256 } from './crypto';
import { error } from './http';
import { mailFor, sendMail, type MailEnv } from './mail';
import { MEMBERS } from './access';

const DAYS = 7;
const MAX_OPEN = 10;

export type Invite = { id: number; user_id: number; email: string; from: string; known: number };

/** The invitation a link's token opens. `known`: its email already has an account. */
export const findInvite = async (db: D1Database, token: string) =>
	db
		.prepare(
			`SELECT i.id, i.user_id, i.email, u.email AS "from",
				EXISTS (SELECT 1 FROM users WHERE email = i.email) AS known
			 FROM invites i JOIN users u ON u.id = i.user_id WHERE i.token_hash = ? AND i.expires_at > ?`
		)
		.bind(await sha256(token), Date.now())
		.first<Invite>();

/** Emails an invitation; asking again for the same email sends a new link. Returns a refusal or null. */
export async function invite(
	env: MailEnv & { DB: D1Database },
	from: { id: number; email: string },
	email: string,
	req: Request
) {
	const db = env.DB;
	const member = await db
		.prepare(`SELECT 1 FROM users WHERE email = ? AND id IN (${MEMBERS})`)
		.bind(email, from.id)
		.first();
	if (member) return error('You already share recipes with that person', 409);

	const token = newToken();
	const now = Date.now();
	const [, added] = await db.batch<{ id: number }>([
		db.prepare('DELETE FROM invites WHERE expires_at <= ?').bind(now),
		db
			.prepare(
				`INSERT INTO invites (user_id, email, token_hash, expires_at) SELECT ?1, ?2, ?3, ?4
				 WHERE (SELECT COUNT(*) FROM invites WHERE user_id = ?1 AND email <> ?2) < ${MAX_OPEN}
				 ON CONFLICT DO UPDATE SET token_hash = excluded.token_hash, expires_at = excluded.expires_at
				 RETURNING id`
			)
			.bind(from.id, email, await sha256(token), now + DAYS * 86_400_000)
	]);
	const id = added.results[0]?.id;
	if (!id) return error('At most {max} invitations can wait at a time', 409, { max: MAX_OPEN });

	const { t, link } = mailFor(req);
	const sent = await sendMail(
		env,
		email,
		t('{from} shares recipes with you', { from: from.email }),
		[
			t("{from} invites you to Retseptid, to see and rate each other's recipes.", {
				from: from.email
			}),
			t('Join here:'),
			link('join', token),
			t("The link works once, for {days} days. If you don't know the sender, ignore this email.", {
				days: DAYS
			})
		]
	);
	if (sent) return null;
	await db.prepare('DELETE FROM invites WHERE id = ?').bind(id).run();
	return error('The email could not be sent. Try again later.', 502);
}
