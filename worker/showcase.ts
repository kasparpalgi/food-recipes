// GET /api/showcase: photos for the login page, before anyone has logged in.
const MAX = 16;

/**
 * The source-site photos (image_url) of recipes everyone who rated them gave 5 stars.
 * Only those: they are already public on the web. An uploaded picture is private, its key
 * the only thing guarding it, so it never goes into this list.
 */
export async function handleShowcase(db: D1Database) {
	const { results } = await db
		.prepare(
			`SELECT image_url FROM recipes
			 WHERE image_url LIKE 'https://%'
			   AND id IN (SELECT recipe_id FROM ratings GROUP BY recipe_id HAVING MIN(stars) = 5)
			 ORDER BY RANDOM() LIMIT ${MAX}`
		)
		.all<{ image_url: string }>();
	return Response.json(
		{ pictures: results.map((r) => r.image_url) },
		{ headers: { 'Cache-Control': 'public, max-age=600' } }
	);
}
