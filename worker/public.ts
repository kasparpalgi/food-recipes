// Public recipes, for anyone with the link and for search engines: GET /api/recipes/:id with no
// login, the page /recipes/:id-title with its title, description and schema.org Recipe in the
// HTML, and /sitemap.xml. Only visibility = 'public'; any other answers as if there were none.
import { SITE } from '../src/lib/brand';
import { recipeParam } from '../src/lib/slug';
import { error, json } from './http';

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
	updated_at: string;
};
export const PICTURES = 'SELECT url, step FROM picture_links WHERE recipe_id = ? ORDER BY position';
type Line = { amount: string; unit: string; food: string; note: string };

async function load(db: D1Database, id: number) {
	const [recipe, tags, ingredients, links, images, pictures] = await db.batch([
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
		db.prepare(PICTURES).bind(id)
	]);
	const r = recipe.results[0] as (Row & { user_id?: number }) | undefined;
	if (!r) return null;
	delete r.user_id;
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
		homes: []
	};
}

/** GET /api/recipes/:id without a login. */
export async function publicRecipe(db: D1Database, id: number) {
	const r = await load(db, id);
	return r ? json(r) : error('Recipe not found', 404);
}

const esc = (s: string) =>
	s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const lines = (s: string) =>
	s
		.split('\n')
		.map((l) => l.trim())
		.filter(Boolean);
const iso = (min: number | null) => (min ? `PT${min}M` : undefined);

/** What goes into the page's <head>. */
export function headOf(r: NonNullable<Awaited<ReturnType<typeof load>>>) {
	const url = `${SITE}/recipes/${recipeParam(r)}`;
	const ingredients = r.ingredients.map((i) =>
		[i.amount, i.unit, i.food, i.note && `(${i.note})`].filter(Boolean).join(' ')
	);
	const about = (r.description || ingredients.join(', ')).replace(/\s+/g, ' ').slice(0, 160);
	const own = r.images.find((i) => i.step === null);
	const image = own ? `${SITE}/api/images/${own.key}` : r.image_url;
	const ld = {
		'@context': 'https://schema.org',
		'@type': 'Recipe',
		name: r.title,
		description: r.description || undefined,
		image: image ?? undefined,
		url,
		dateModified: r.updated_at,
		recipeCategory: r.category || undefined,
		keywords: r.tags.join(', ') || undefined,
		recipeYield: r.servings ? String(r.servings) : undefined,
		prepTime: iso(r.prep_min),
		cookTime: iso(r.cook_min),
		totalTime: iso((r.prep_min ?? 0) + (r.cook_min ?? 0)),
		recipeIngredient: ingredients,
		recipeInstructions: lines(r.steps).map((text) => ({ '@type': 'HowToStep', text }))
	};
	const meta = (key: string, value: string | null | undefined) =>
		value ? `<meta ${key} content="${esc(value)}">` : '';
	return [
		`<title>${esc(r.title)} · Rets Ept</title>`,
		`<link rel="canonical" href="${esc(url)}">`,
		meta('name="description"', about),
		meta('property="og:type"', 'article'),
		meta('property="og:title"', r.title),
		meta('property="og:description"', about),
		meta('property="og:url"', url),
		meta('property="og:image"', image),
		// "<" inside a string would end the script; JSON reads \u003c as the same character.
		`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`
	].join('');
}

/** The app's page for /recipes/:id-title. A public recipe's has its head filled in. */
export async function recipePage(req: Request, env: Env, id: number) {
	const page = await env.ASSETS.fetch(req);
	const r = page.ok ? await load(env.DB, id) : null;
	if (!r) return page;
	return new HTMLRewriter()
		.on('title', { element: (e) => void e.remove() })
		.on('head', { element: (e) => void e.append(headOf(r), { html: true }) })
		.transform(page);
}

/** /sitemap.xml: every public recipe. */
export async function sitemap(db: D1Database) {
	const { results } = await db
		.prepare(
			`SELECT id, title, date(updated_at) AS day FROM recipes WHERE visibility = 'public' ORDER BY id`
		)
		.all<{ id: number; title: string; day: string }>();
	const urls = results.map(
		(r) =>
			`<url><loc>${esc(`${SITE}/recipes/${recipeParam(r)}`)}</loc><lastmod>${r.day}</lastmod></url>`
	);
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>\n`,
		{ headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'public, max-age=3600' } }
	);
}
