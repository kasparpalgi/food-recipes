// GET /api/daily: the landing page's pick of the day, for anyone, logged in or not.
import { readLang } from '../src/lib/i18n';

/**
 * One public recipe that everyone who rated it gave 5 stars, the same all day for everybody,
 * the next one tomorrow. null when there is none yet. Shaped like a recipe in the list, its title
 * in the app's language when a translation is kept.
 */
export async function handleDaily(req: Request, db: D1Database) {
	const recipe = await db
		.prepare(
			`WITH top AS (SELECT r.* FROM recipes r WHERE r.visibility = 'public'
				AND r.id IN (SELECT recipe_id FROM ratings GROUP BY recipe_id HAVING MIN(stars) = 5))
			 SELECT id, COALESCE((SELECT json_extract(body, '$.title') FROM translations
					WHERE recipe_id = top.id AND lang = ?), title) AS title, category, NULL AS category_name, prep_min, cook_min, description,
				NULL AS stars, 5 AS average, '' AS added_by, NULL AS last_cooked, image_url,
				(SELECT key FROM images WHERE recipe_id = top.id AND step IS NULL ORDER BY id LIMIT 1) AS image_key,
				(SELECT json_group_array(t.name) FROM recipe_tags rt JOIN tags t ON t.id = rt.tag_id
					WHERE rt.recipe_id = top.id) AS tags
			 FROM top ORDER BY id
			 LIMIT 1 OFFSET CAST(julianday('now') AS INTEGER) % MAX((SELECT COUNT(*) FROM top), 1)`
		)
		.bind(readLang(req.headers.get('Accept-Language')))
		.first<{ tags: string }>();
	return Response.json(
		{ recipe: recipe && { ...recipe, tags: JSON.parse(recipe.tags) as string[] } },
		{ headers: { 'Cache-Control': 'public, max-age=600', Vary: 'Accept-Language' } }
	);
}
