// Homes in the database: making, opening and leaving one. worker/household.ts is the API.
import type { Account, User } from './auth';
import { error } from './http';

/** A new home with one person in it, named after them if not told otherwise. Returns its id. */
export async function createHome(db: D1Database, who: Account, name = '') {
	const [, member] = await db.batch<{ home_id: number }>([
		db.prepare('INSERT INTO homes (name) VALUES (?)').bind(name || who.email.split('@')[0]),
		db
			.prepare('INSERT INTO members (home_id, user_id) VALUES (last_insert_rowid(), ?) RETURNING *')
			.bind(who.id)
	]);
	return member.results[0].home_id;
}

/** Puts every recipe I added into a home I am in. */
export const addMyRecipes = (db: D1Database, userId: number, home: number) =>
	db
		.prepare(
			'INSERT OR IGNORE INTO recipe_homes (recipe_id, home_id) SELECT id, ? FROM recipes WHERE user_id = ?'
		)
		.bind(home, userId)
		.run();

/** Which of my other homes have the recipe too. It stays in the open one. */
export const shareWith = (db: D1Database, user: User, id: number, homes: unknown[]) =>
	db.batch([
		db.prepare('DELETE FROM recipe_homes WHERE recipe_id = ? AND home_id <> ?').bind(id, user.home),
		db
			.prepare(
				`INSERT OR IGNORE INTO recipe_homes (recipe_id, home_id) SELECT ?, home_id FROM members
				 WHERE user_id = ? AND home_id IN (SELECT value FROM json_each(?))`
			)
			.bind(id, user.id, JSON.stringify(homes.filter(Number.isInteger)))
	]);

/** Recipes a person added that are in this home and no other. */
const ONLY_HERE = `SELECT rh.recipe_id FROM recipe_homes rh JOIN recipes r ON r.id = rh.recipe_id
	WHERE r.user_id = ?1 GROUP BY rh.recipe_id HAVING COUNT(*) = 1 AND MAX(rh.home_id) = ?2`;

/**
 * Takes a person out of a home, with the recipes they added. The ones that were only there go to a
 * home that person has to themselves, never to one other people would see them in.
 * Returns a refusal or null.
 */
export async function leaveHome(db: D1Database, who: Account, home: number) {
	const now = (await db
		.prepare(
			`SELECT (SELECT COUNT(*) FROM members WHERE home_id = ?2) = 1 AS alone,
				(SELECT COUNT(*) FROM members WHERE user_id = ?1) = 1 AS last,
				EXISTS (${ONLY_HERE}) AS only_here,
				(SELECT m.home_id FROM members m WHERE m.user_id = ?1 AND m.home_id <> ?2 AND NOT EXISTS
					(SELECT 1 FROM members o WHERE o.home_id = m.home_id AND o.user_id <> ?1)
				 ORDER BY m.home_id LIMIT 1) AS own`
		)
		.bind(who.id, home)
		.first<{ alone: number; last: number; only_here: number; own: number | null }>())!;
	if (now.alone && now.last) return error('This is your only home', 409);
	if (now.alone && now.only_here && !now.own)
		return error('Some of your recipes are only in this home. Add them to another one first.', 409);

	const own = now.own ?? (now.last || now.only_here ? await createHome(db, who) : null);
	await db.batch([
		db
			.prepare(
				`INSERT INTO recipe_homes (recipe_id, home_id)
				 SELECT recipe_id, ?3 FROM (${ONLY_HERE}) WHERE ?3 IS NOT NULL`
			)
			.bind(who.id, home, own),
		db
			.prepare(
				`DELETE FROM recipe_homes WHERE home_id = ?2
				 AND recipe_id IN (SELECT id FROM recipes WHERE user_id = ?1)`
			)
			.bind(who.id, home),
		db.prepare('DELETE FROM invites WHERE user_id = ?1 AND home_id = ?2').bind(who.id, home),
		db.prepare('DELETE FROM members WHERE user_id = ?1 AND home_id = ?2').bind(who.id, home),
		// The last one out: its plan, list and pantry go too.
		db
			.prepare('DELETE FROM homes WHERE id = ?1 AND ?1 NOT IN (SELECT home_id FROM members)')
			.bind(home)
	]);
	return null;
}
