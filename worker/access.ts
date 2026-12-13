// Who may see what, as SQL. Each takes one parameter: the logged-in user's id.

/** The ids of everyone in my household, me included. */
export const MEMBERS = `SELECT m.id FROM users me JOIN users m ON m.household = me.household
	WHERE me.id = ?`;

/** Recipe `r` belongs to someone in my household. Changing it still takes r.user_id = me. */
export const VISIBLE = `r.user_id IN (${MEMBERS})`;

/** Who added recipe `r`, or NULL when that is me. */
export const ADDED_BY = `(SELECT u.email FROM users u WHERE u.id = r.user_id AND u.id <> ?) AS added_by`;
