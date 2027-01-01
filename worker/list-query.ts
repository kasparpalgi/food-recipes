// Builds the recipe list SQL from the URL filters. Every value is a bound parameter.
import type { Filters } from '../src/lib/filters';
import { flagOf } from '../src/lib/flags';
import { formsOf } from '../src/lib/food-names';
import type { Lang } from '../src/lib/i18n';
import type { User } from './auth';
import { ADDED_BY, MEMBERS, VISIBLE } from './access';

const HAS_TAG = `EXISTS (SELECT 1 FROM recipe_tags rt JOIN tags t ON t.id = rt.tag_id
	WHERE rt.recipe_id = r.id AND t.name = ?)`;

/** What a search reads as another character. SQLite's lower() only knows a to z. */
const SAME = ['Õõ', 'Ää', 'Öö', 'Üü', 'Šš', 'Žž', '( ', ') ', ', ', '/ '];
const plain = (s: string) => s.toLowerCase().replace(/[(),/]/g, ' ');
const plainSql = (sql: string) =>
	SAME.reduce((s, [from, to]) => `replace(${s}, '${from}', '${to}')`, `lower(${sql})`);
/** Any of the words (a JSON array) is in the title, the description or a food, as written or in a
 *  kept translation: an English recipe is found in Estonian too, whatever language the app is in.
 *  D1 takes at most 5 SELECTs in a UNION. */
const HAS_WORD = `EXISTS (SELECT 1 FROM json_each(?) w JOIN (
	SELECT r.title || ' ' || r.description AS s
	UNION ALL SELECT food FROM ingredients WHERE recipe_id = r.id
	UNION ALL SELECT json_extract(body, '$.title') || ' ' || json_extract(body, '$.description')
		FROM translations WHERE recipe_id = r.id
	UNION ALL SELECT json_extract(f.value, '$.food')
		FROM translations x, json_each(x.body, '$.ingredients') f WHERE x.recipe_id = r.id
	) ON instr(' ' || ${plainSql('s')} || ' ', w.value))`;
/** The other forms of a food only as whole words: "mett" is honey, "mettuda" is not. */
const forms = (food: string) => formsOf(food).map((form) => ` ${form} `);

const like = (word: string) => `%${word.replace(/[\\%_]/g, (c) => '\\' + c)}%`;

export function listQuery(
	user: Omit<User, 'email'>,
	f: Filters,
	lang: Lang
): { sql: string; params: unknown[] } {
	const where = [VISIBLE];
	// These lead, in the order the query has them: ADDED_BY, the translations join, the three
	// JOINs and VISIBLE.
	// Logged out (id 0): the average of everyone's stars, not the home's.
	const raters = user.id ? `WHERE user_id IN (${MEMBERS})` : '';
	const params: unknown[] = [user.id, lang, user.id, user.home, ...(user.id ? [user.home] : [])];
	params.push(user.id);
	const add = (sql: string, ...values: unknown[]) => {
		where.push(sql);
		params.push(...values);
	};

	const words = plain(f.q).split(/\s+/).filter(Boolean).slice(0, 5);
	const any = words.map((w) => [w, ...forms(w)]);
	// Or all the words as one food: "punane sibul" is also "punast sibulat".
	const whole = words.length > 1 ? forms(words.join(' ')) : [];
	if (words.length)
		add(
			`(${any.map(() => HAS_WORD).join(' AND ')}${whole.length ? ` OR ${HAS_WORD}` : ''})`,
			...[...any, ...(whole.length ? [whole] : [])].map((w) => JSON.stringify(w))
		);
	if (f.category) add('r.category = ? COLLATE NOCASE', f.category);
	// A recipe without times doesn't pass a time filter: we can't tell it's quick.
	if (f.prep) add('r.prep_min <= ?', f.prep);
	if (f.total)
		add(
			'(r.prep_min IS NOT NULL OR r.cook_min IS NOT NULL) AND COALESCE(r.prep_min, 0) + COALESCE(r.cook_min, 0) <= ?',
			f.total
		);
	for (const t of f.tags) add(HAS_TAG, t);
	for (const t of f.not) add(`NOT ${HAS_TAG}`, t);
	// By the title as written: a translation may have lost the flag.
	if (f.flags.length)
		add(
			`(${f.flags.map(() => 'r.title LIKE ?').join(' OR ')})`,
			...f.flags.map((c) => like(flagOf(c)))
		);
	if (f.stars && f.rated === 'nobody') {
		// No stars at all: then nobody gave it fewer either.
		add('COALESCE(a.lowest, 5) >= ?', f.stars);
		if (f.all) add(`a.raters = (SELECT COUNT(*) FROM (${MEMBERS}))`, user.home);
	} else if (f.stars) add(f.rated === 'average' ? 'a.average >= ?' : 's.stars >= ?', f.stars);
	if (f.idle) add(`(c.last IS NULL OR c.last <= date('now', ?))`, `-${f.idle} days`);

	const sql = `SELECT r.id, COALESCE(json_extract(tr.body, '$.title'), r.title) AS title,
		r.category, json_extract(tr.body, '$.category') AS category_name,
		r.prep_min, r.cook_min, s.stars, a.average, c.last AS last_cooked,
		${ADDED_BY}, r.image_url,
		(SELECT key FROM images WHERE recipe_id = r.id AND step IS NULL ORDER BY id LIMIT 1) AS image_key,
		(SELECT json_group_array(t.name) FROM recipe_tags rt JOIN tags t ON t.id = rt.tag_id
			WHERE rt.recipe_id = r.id) AS tags
	FROM recipes r
	LEFT JOIN translations tr ON tr.recipe_id = r.id AND tr.lang = ?
	LEFT JOIN ratings s ON s.recipe_id = r.id AND s.user_id = ?
	LEFT JOIN (SELECT recipe_id, MAX(cooked_on) AS last FROM cooked
		WHERE user_id IN (${MEMBERS}) GROUP BY recipe_id) c ON c.recipe_id = r.id
	LEFT JOIN (SELECT recipe_id, ROUND(AVG(stars), 1) AS average,
		MIN(stars) AS lowest, COUNT(*) AS raters FROM ratings
		${raters} GROUP BY recipe_id) a ON a.recipe_id = r.id
	WHERE ${where.join('\n\t\tAND ')}
	ORDER BY title COLLATE NOCASE`;
	return { sql, params };
}
