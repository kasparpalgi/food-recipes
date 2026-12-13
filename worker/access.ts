// Who may see what, as SQL. MEMBERS and VISIBLE take one parameter: the id of the home I have open.

/** The ids of everyone in the home, me included. */
export const MEMBERS = 'SELECT user_id FROM members WHERE home_id = ?';

/** Recipe `r` is in the home. Changing it also takes r.user_id = me. */
export const VISIBLE = 'r.id IN (SELECT recipe_id FROM recipe_homes WHERE home_id = ?)';

/** Who added recipe `r`, or NULL when that is me, whose id is the one parameter. */
export const ADDED_BY = `(SELECT u.email FROM users u WHERE u.id = r.user_id AND u.id <> ?) AS added_by`;

/** The home user `u` opens: the one asked for (the one parameter) if they are in it, or their first. */
export const OPEN_HOME = `(SELECT m.home_id FROM members m WHERE m.user_id = u.id
	ORDER BY m.home_id = ? DESC, m.home_id LIMIT 1)`;
