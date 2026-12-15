// Who may see what, as SQL. MEMBERS takes one parameter: the id of the home I have open.
// VISIBLE and ADDED_BY take one: my user id.

/** The ids of everyone in the home, me included. */
export const MEMBERS = 'SELECT user_id FROM members WHERE home_id = ?';

/** Recipe `r` is mine, or it is public and we share a home, or it is in one of my homes. The
 *  home I have open does not matter. Changing it also takes r.user_id = me. */
export const VISIBLE = `r.id IN (SELECT v.id FROM recipes v, (SELECT ? AS me) p WHERE v.user_id = p.me
	OR v.visibility = 'public' AND v.user_id IN (SELECT o.user_id FROM members o
		JOIN members m ON m.home_id = o.home_id WHERE m.user_id = p.me)
	OR v.visibility = 'homes' AND v.id IN (SELECT rh.recipe_id FROM recipe_homes rh
		JOIN members m ON m.home_id = rh.home_id WHERE m.user_id = p.me))`;

/** Who added recipe `r`, or NULL when that is me, whose id is the one parameter. */
export const ADDED_BY = `(SELECT u.email FROM users u WHERE u.id = r.user_id AND u.id <> ?) AS added_by`;

/** The home user `u` opens: the one asked for (the one parameter) if they are in it, or their first. */
export const OPEN_HOME = `(SELECT m.home_id FROM members m WHERE m.user_id = u.id
	ORDER BY m.home_id = ? DESC, m.home_id LIMIT 1)`;
