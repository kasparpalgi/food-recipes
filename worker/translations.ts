// GET /api/recipes/:id/translation?to=en: the recipe's own text in that language (the app's when
// not told), made by the AI the first time and kept. null: it is in that language already.
import { readLang } from '../src/lib/i18n';
import { VISIBLE } from './access';
import { currentUser } from './auth';
import { error, json } from './http';
import { askKimi, KimiBusy, type KimiEnv } from './kimi';
import { translationOf } from './translate';

type Env = KimiEnv & { DB: D1Database };

export async function handleTranslation(req: Request, env: Env, id: number) {
	if (req.method !== 'GET') return error('Not found', 404);
	const user = await currentUser(req, env.DB);
	if (!user) return error('Not logged in', 401);
	const [recipe, ingredients] = await env.DB.batch([
		env.DB.prepare(
			`SELECT r.id, r.title, r.description, r.category, r.steps, r.notes FROM recipes r
			 WHERE r.id = ? AND ${VISIBLE}`
		).bind(id, user.id),
		env.DB.prepare(
			'SELECT amount, unit, food, note FROM ingredients WHERE recipe_id = ? ORDER BY position'
		).bind(id)
	]);
	const r = recipe.results[0] as Parameters<typeof translationOf>[1] | undefined;
	if (!r) return error('Recipe not found', 404);
	r.ingredients = ingredients.results as typeof r.ingredients;
	const asked = new URL(req.url).searchParams.get('to');
	const to = readLang(asked ?? req.headers.get('Accept-Language'));
	try {
		return json(await translationOf(env.DB, r, to, (...q) => askKimi(env, ...q)));
	} catch (e) {
		console.error('Translation failed', e);
		if (e instanceof KimiBusy) return error('The AI is busy. Try again in a minute.', 429);
		return error('The AI could not translate this just now. Try again later.', 502);
	}
}
