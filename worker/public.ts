// Public recipes, for anyone with the link and for search engines: GET /api/recipes/:id with no
// login, the pages / and /recipes/:id-title with their head filled in (worker/head.ts), and
// /sitemap.xml. Only visibility = 'public'; any other answers as if there were none. A kept
// translation comes along; the pages and the sitemap are in Estonian, as the app opens in it.
import { SITE } from '../src/lib/brand';
import type { Lang } from '../src/lib/i18n';
import { recipeParam } from '../src/lib/slug';
import { esc, homeHead, recipeHead } from './head';
import { error, json } from './http';
import type { Translation } from './translate';

type Env = { DB: D1Database; ASSETS: Fetcher };
type Row = {
	id: number;
	title: string;
	description: string;
	category: string;
	servings: number | null;
	prep_min: number | null;
	cook_min: number | null;
	image_url: string | null;
	steps: string;
	notes: string;
	created_at: string;
	updated_at: string;
};
export const PICTURES = 'SELECT url, step FROM picture_links WHERE recipe_id = ? ORDER BY position';
type Line = { amount: string; unit: string; food: string; note: string };

async function load(db: D1Database, id: number, lang: Lang) {
	const [recipe, tags, ingredients, links, images, pictures, kept] = await db.batch([
		db.prepare(`SELECT * FROM recipes WHERE id = ? AND visibility = 'public'`).bind(id),
		db
			.prepare(
				'SELECT t.name FROM recipe_tags rt JOIN tags t ON t.id = rt.tag_id WHERE rt.recipe_id = ?'
			)
			.bind(id),
		db
			.prepare(
				'SELECT amount, unit, food, note FROM ingredients WHERE recipe_id = ? ORDER BY position'
			)
			.bind(id),
		db.prepare('SELECT url, comment FROM links WHERE recipe_id = ? ORDER BY position').bind(id),
		db.prepare('SELECT id, key, step FROM images WHERE recipe_id = ? ORDER BY id').bind(id),
		db.prepare(PICTURES).bind(id),
		db.prepare('SELECT body FROM translations WHERE recipe_id = ? AND lang = ?').bind(id, lang)
	]);
	const r = recipe.results[0] as (Row & { user_id?: number }) | undefined;
	if (!r) return null;
	delete r.user_id;
	const [translation] = kept.results as { body: string }[];
	return {
		...r,
		tags: (tags.results as { name: string }[]).map((t) => t.name).sort(),
		ingredients: (ingredients.results as Line[]).map((i) => ({ ...i, buy: null })),
		links: links.results as { url: string; comment: string }[],
		images: images.results as { id: number; key: string; step: number | null }[],
		pictures: pictures.results as { url: string; step: number | null }[],
		// Read by someone it is not shared with: nothing to change, rate or shop. Nobody's stars,
		// days or address.
		guest: true,
		added_by: null,
		stars: null,
		cooked: [],
		others: [],
		homes: [],
		...(translation && { translation: JSON.parse(translation.body) as Translation })
	};
}

/** GET /api/recipes/:id without a login. lang: the app's. */
export async function publicRecipe(db: D1Database, id: number, lang: Lang) {
	const r = await load(db, id, lang);
	return r ? json(r) : error('Recipe not found', 404);
}

/** The app's page, its title swapped for the given head. */
const withHead = (page: Response, head: string) =>
	new HTMLRewriter()
		.on('title', { element: (e) => void e.remove() })
		.on('head', { element: (e) => void e.append(head, { html: true }) })
		.transform(page);

/** /: the front page. */
export async function homePage(req: Request, env: Env) {
	const page = await env.ASSETS.fetch(req);
	return page.ok ? withHead(page, homeHead()) : page;
}

/** /recipes/:id-title. A public recipe's has its head filled in; any other is kept out of search. */
export async function recipePage(req: Request, env: Env, id: number) {
	const page = await env.ASSETS.fetch(req);
	if (!page.ok) return page;
	const r = await load(env.DB, id, 'et');
	if (r) return withHead(page, recipeHead({ ...r, ...r.translation }));
	const out = new Response(page.body, page);
	out.headers.set('X-Robots-Tag', 'noindex');
	return out;
}

/** /sitemap.xml: the front page and every public recipe. */
export async function sitemap(db: D1Database) {
	const { results } = await db
		.prepare(
			`SELECT r.id, COALESCE(json_extract(tr.body, '$.title'), r.title) AS title, date(r.updated_at) AS day
			 FROM recipes r LEFT JOIN translations tr ON tr.recipe_id = r.id AND tr.lang = 'et'
			 WHERE r.visibility = 'public' ORDER BY r.id`
		)
		.all<{ id: number; title: string; day: string }>();
	const home = `<url><loc>${SITE}/</loc></url>`;
	const urls = results.map(
		(r) =>
			`<url><loc>${esc(`${SITE}/recipes/${recipeParam(r)}`)}</loc><lastmod>${r.day}</lastmod></url>`
	);
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${home}${urls.join('')}</urlset>\n`,
		{ headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'public, max-age=3600' } }
	);
}
