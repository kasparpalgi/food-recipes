// Who may see what, as SQL. MEMBERS takes one parameter: the id of the home I have open.
// VISIBLE and ADDED_BY take one: my user id.

/** The ids of everyone in the home, me included. */
export const MEMBERS = 'SELECT user_id FROM members WHERE home_id = ?';

/** Recipe `r` is public, or mine, or in one of my homes. The home I have open does not matter.
 *  Changing it also takes r.user_id = me. */
export const VISIBLE = `r.id IN (SELECT v.id FROM recipes v, (SELECT ? AS me) p WHERE v.user_id = p.me
	OR v.visibility = 'public'
	OR v.visibility = 'homes' AND v.id IN (SELECT rh.recipe_id FROM recipe_homes rh
		JOIN members m ON m.home_id = rh.home_id WHERE m.user_id = p.me))`;

/** Who added recipe `r`: NULL when that is me (the one parameter), their email when we share a
 *  home, else '' (someone else: a stranger's address stays theirs). */
export const ADDED_BY = `(SELECT CASE WHEN EXISTS (SELECT 1 FROM members o JOIN members m
	ON m.home_id = o.home_id WHERE o.user_id = u.id AND m.user_id = p.me) THEN u.email ELSE '' END
	FROM users u, (SELECT ? AS me) p WHERE u.id = r.user_id AND u.id <> p.me) AS added_by`;

/** The home user `u` opens: the one asked for (the one parameter) if they are in it, or their first. */
export const OPEN_HOME = `(SELECT m.home_id FROM members m WHERE m.user_id = u.id
	ORDER BY m.home_id = ? DESC, m.home_id LIMIT 1)`;
