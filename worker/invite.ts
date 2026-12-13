// Invitations by email: the link proves the address is yours and puts you in the home.
import { newToken, sha256 } from './crypto';
import { error } from './http';
import { mailFor, sendMail, type MailEnv } from './mail';
import { MEMBERS } from './access';
import type { User } from './auth';

const DAYS = 7;
const MAX_OPEN = 10;

export type Invite = {
	id: number;
	home_id: number;
	email: string;
	from: string;
	/** The home's name. */
	home: string;
	known: number;
};

/** The invitation a link's token opens. `known`: its email already has an account. */
export const findInvite = async (db: D1Database, token: string) =>
	db
		.prepare(
			`SELECT i.id, i.home_id, i.email, u.email AS "from", h.name AS home,
				EXISTS (SELECT 1 FROM users WHERE email = i.email) AS known
			 FROM invites i JOIN users u ON u.id = i.user_id JOIN homes h ON h.id = i.home_id
			 WHERE i.token_hash = ? AND i.expires_at > ?`
		)
		.bind(await sha256(token), Date.now())
		.first<Invite>();

/** Emails an invitation; asking again for the same email sends a new link. Returns a refusal or null. */
export async function invite(
	env: MailEnv & { DB: D1Database },
	from: User,
	email: string,
	req: Request
) {
	const db = env.DB;
	const member = await db
		.prepare(`SELECT 1 FROM users WHERE email = ? AND id IN (${MEMBERS})`)
		.bind(email, from.home)
		.first();
	if (member) return error('You already share recipes with that person', 409);

	const token = newToken();
	const now = Date.now();
	const [, added] = await db.batch<{ id: number }>([
		db.prepare('DELETE FROM invites WHERE expires_at <= ?').bind(now),
		db
			.prepare(
				`INSERT INTO invites (user_id, email, token_hash, expires_at, home_id) SELECT ?1, ?2, ?3, ?4, ?5
				 WHERE (SELECT COUNT(*) FROM invites WHERE user_id = ?1 AND NOT (home_id = ?5 AND email = ?2)) < ${MAX_OPEN}
				 ON CONFLICT (home_id, email) DO UPDATE SET user_id = excluded.user_id,
					token_hash = excluded.token_hash, expires_at = excluded.expires_at
				 RETURNING id`
			)
			.bind(from.id, email, await sha256(token), now + DAYS * 86_400_000, from.home)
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
