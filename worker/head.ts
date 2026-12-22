// What search engines and link previews read in a page's <head>. The app draws itself with a
// script, so the Worker writes these into the HTML for / and a public recipe (worker/public.ts).
import { NAME, SITE, SLOGAN } from '../src/lib/brand';
import { recipeParam } from '../src/lib/slug';
import { CUISINES } from '../src/lib/tags';

/** The share picture of a page that has none of its own: the logo on navy, 1200×630. */
const PICTURE = `${SITE}/og.png`;
const ABOUT =
	'Retseptid koostisosade, aegade ja piltidega. Hoia oma retsepte, planeeri nädal ja koosta ostunimekiri. Liituda võib igaüks.';

export const esc = (s: string) =>
	s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const lines = (s: string) =>
	s
		.split('\n')
		.map((l) => l.trim())
		.filter(Boolean);
const iso = (min: number | null) => (min ? `PT${min}M` : undefined);
/** SQLite's "2026-12-15 10:00:00", which is UTC, as ISO 8601. */
const when = (at: string | undefined) => (at ? `${at.replace(' ', 'T')}Z` : undefined);

type Page = { title: string; about: string; url: string; image: string; type: string; ld: object };

function head({ title, about, url, image, type, ld }: Page) {
	const meta = (key: string, value: string) =>
		value ? `<meta ${key} content="${esc(value)}">` : '';
	return [
		`<title>${esc(title)}</title>`,
		`<link rel="canonical" href="${esc(url)}">`,
		meta('name="description"', about),
		meta('property="og:site_name"', NAME),
		meta('property="og:locale"', 'et_EE'),
		meta('property="og:type"', type),
		meta('property="og:title"', title),
		meta('property="og:description"', about),
		meta('property="og:url"', url),
		meta('property="og:image"', image),
		meta('name="twitter:card"', 'summary_large_image'),
		// "<" inside a string would end the script; JSON reads \u003c as the same character.
		`<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...ld }).replace(/</g, '\\u003c')}</script>`
	].join('');
}

/** The front page: the site's name for search results. */
export const homeHead = () =>
	head({
		title: `${NAME} · ${SLOGAN}`,
		about: ABOUT,
		url: `${SITE}/`,
		image: PICTURE,
		type: 'website',
		ld: { '@type': 'WebSite', name: NAME, alternateName: SLOGAN, url: `${SITE}/`, inLanguage: 'et' }
	});

type Recipe = {
	id: number;
	title: string;
	description: string;
	category: string;
	servings: number | null;
	prep_min: number | null;
	cook_min: number | null;
	image_url: string | null;
	steps: string;
	created_at?: string;
	updated_at: string;
	tags: string[];
	ingredients: { amount: string; unit: string; food: string; note: string }[];
	images: { key: string; step: number | null }[];
	pictures?: { url: string; step: number | null }[];
};

/** Every picture of the dish, its main one first: Google shows no Recipe without one. */
function pictures(r: Recipe) {
	const own = r.images.map((i) => ({ url: `${SITE}/api/images/${i.key}`, step: i.step }));
	const all = [
		...own,
		...(r.image_url ? [{ url: r.image_url, step: null }] : []),
		...(r.pictures ?? [])
	];
	const main = all.filter((p) => p.step === null).map((p) => p.url);
	return [...new Set([...main, ...all.map((p) => p.url)])];
}

/** A public recipe: its own title, words and picture, and a schema.org Recipe. */
export function recipeHead(r: Recipe) {
	const url = `${SITE}/recipes/${recipeParam(r)}`;
	const ingredients = r.ingredients.map((i) =>
		[i.amount, i.unit, i.food, i.note && `(${i.note})`].filter(Boolean).join(' ')
	);
	const images = pictures(r);
	return head({
		title: `${r.title} · ${NAME}`,
		about: (r.description || ingredients.join(', ')).replace(/\s+/g, ' ').slice(0, 160),
		url,
		image: images[0] ?? PICTURE,
		type: 'article',
		ld: {
			'@type': 'Recipe',
			name: r.title,
			description: r.description || undefined,
			// With no picture of its own, the site's: a Recipe without one is left out of search.
			image: images.length ? images : [PICTURE],
			author: { '@type': 'Organization', name: NAME, url: `${SITE}/` },
			url,
			datePublished: when(r.created_at),
			dateModified: when(r.updated_at),
			recipeCategory: r.category || undefined,
			recipeCuisine: r.tags.filter((t) => CUISINES.includes(t)).join(', ') || undefined,
			keywords: r.tags.join(', ') || undefined,
			recipeYield: r.servings ? String(r.servings) : undefined,
			prepTime: iso(r.prep_min),
			cookTime: iso(r.cook_min),
			totalTime: iso((r.prep_min ?? 0) + (r.cook_min ?? 0)),
			recipeIngredient: ingredients,
			recipeInstructions: lines(r.steps).map((text) => ({ '@type': 'HowToStep', text }))
		}
	});
}
