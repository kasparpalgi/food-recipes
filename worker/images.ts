// Uploaded recipe pictures, kept in R2. POST /api/recipes/:id/images[?step=n] (the JPEG itself),
// DELETE /api/recipes/:id/images/:imageId, GET /api/images/:key.
import { currentUser } from './auth';
import { newToken } from './crypto';
import { error, json } from './http';

export type ImageEnv = { DB: D1Database; IMAGES: R2Bucket };
const MAX_BYTES = 5_000_000;
/** The recipe's own and its steps' together. */
const MAX_IMAGES = 50;
const MAX_STEP = 199;

/** No login: an <img> can't send one. The key is 64 random characters, so it can't be guessed. */
export async function serveImage(req: Request, env: ImageEnv, key: string) {
	const file = req.method === 'GET' ? await env.IMAGES.get(key) : null;
	if (!file) return error('Not found', 404);
	return new Response(file.body, {
		headers: {
			'Content-Type': 'image/jpeg',
			'X-Content-Type-Options': 'nosniff',
			// A key's picture never changes.
			'Cache-Control': 'public, max-age=31536000, immutable'
		}
	});
}

async function add(req: Request, env: ImageEnv, recipeId: number) {
	const tooBig = () => error('That picture is too big', 413);
	if (Number(req.headers.get('Content-Length')) > MAX_BYTES) return tooBig();
	const bytes = await req.arrayBuffer();
	if (bytes.byteLength > MAX_BYTES) return tooBig();
	// The app turns every picture into a JPEG, so nothing else is let in.
	const [a, b, c] = new Uint8Array(bytes);
	if (a !== 0xff || b !== 0xd8 || c !== 0xff) return error('That is not a JPEG picture', 400);

	// step: the step's line, from 0. None: the recipe's own picture.
	const raw = new URL(req.url).searchParams.get('step');
	if (raw !== null && !(/^\d{1,3}$/.test(raw) && Number(raw) <= MAX_STEP))
		return error('Not found', 404);
	const step = raw === null ? null : Number(raw);

	const key = `${newToken()}.jpg`;
	const row = await env.DB.prepare(
		`INSERT INTO images (recipe_id, key, step) SELECT ?1, ?2, ?3
		 WHERE (SELECT COUNT(*) FROM images WHERE recipe_id = ?1) < ${MAX_IMAGES} RETURNING id`
	)
		.bind(recipeId, key, step)
		.first<{ id: number }>();
	if (!row) return error('At most {max} pictures per recipe', 409, { max: MAX_IMAGES });
	try {
		await env.IMAGES.put(key, bytes, { httpMetadata: { contentType: 'image/jpeg' } });
	} catch (e) {
		console.error('R2 upload failed', e);
		await env.DB.prepare('DELETE FROM images WHERE id = ?').bind(row.id).run();
		return error('The picture could not be saved. Try again later.', 502);
	}
	return json({ id: row.id, key, step }, 201);
}

/**
 * Deletes a recipe's pictures, or just one, from R2 and then the database: if R2 fails, the
 * row is still there to try again. Call only after the ownership check.
 */
export async function dropImages(env: ImageEnv, recipeId: number, imageId: number | null = null) {
	const { results } = await env.DB.prepare(
		'SELECT id, key FROM images WHERE recipe_id = ?1 AND (?2 IS NULL OR id = ?2)'
	)
		.bind(recipeId, imageId)
		.all<{ id: number; key: string }>();
	if (!results.length) return;
	await env.IMAGES.delete(results.map((i) => i.key));
	await env.DB.prepare('DELETE FROM images WHERE id IN (SELECT value FROM json_each(?))')
		.bind(JSON.stringify(results.map((i) => i.id)))
		.run();
}

export const owns = async (db: D1Database, userId: number, recipeId: number) =>
	!!(await db
		.prepare('SELECT 1 FROM recipes WHERE id = ? AND user_id = ?')
		.bind(recipeId, userId)
		.first());

export async function handleImages(
	req: Request,
	env: ImageEnv,
	recipeId: number,
	imageId: number | null
) {
	const user = await currentUser(req, env.DB);
	if (!user) return error('Not logged in', 401);
	if (!(await owns(env.DB, user.id, recipeId))) return error('Recipe not found', 404);
	if (req.method === 'POST' && imageId === null) return add(req, env, recipeId);
	if (req.method === 'DELETE' && imageId !== null) {
		await dropImages(env, recipeId, imageId);
		return new Response(null, { status: 204 });
	}
	return error('Not found', 404);
}
