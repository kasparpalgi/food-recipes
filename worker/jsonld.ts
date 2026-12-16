// Reads a page's schema.org Recipe (JSON-LD), the data recipe sites publish for Google.
import { decodeEntities, textLines } from './html';
import type { RecipeInput } from './recipe-input';

/** What the importer hands to the edit form: ingredients as lines, like the form sends them. */
export type ImportDraft = Omit<RecipeInput, 'ingredients' | 'pictures'> & { ingredients: string[] };

type Node = Record<string, unknown>;
const SCRIPT = /<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi;

const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : v == null ? [] : [v]);
// Decoded first: some sites escape their tags ("&lt;p&gt;").
const toLines = (v: unknown) =>
	typeof v === 'string' || typeof v === 'number' ? textLines(decodeEntities(String(v))) : [];
const oneLine = (v: unknown) => toLines(v).join(' ');

/** Every Recipe anywhere in the data: top level, in a list, in @graph or nested. */
function recipes(v: unknown): Node[] {
	if (!v || typeof v !== 'object') return [];
	const own = !Array.isArray(v) && list((v as Node)['@type']).includes('Recipe');
	return [...(own ? [v as Node] : []), ...Object.values(v).flatMap(recipes)];
}

function parse(json: string): unknown {
	try {
		// Raw line breaks inside strings are invalid JSON but common.
		return JSON.parse(json.replace(/[\r\n\t]+/g, ' '));
	} catch {
		return null;
	}
}

/** "PT1H30M" to 90; null when missing, empty or zero. */
export function isoMinutes(v: unknown): number | null {
	const m = oneLine(v).match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:[\d.]+S)?)?$/i);
	if (!m) return null;
	return Number(m[1] ?? 0) * 1440 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0) || null;
}

/** Steps come as text, a list of texts, HowToSteps, or HowToSections holding steps. */
function steps(v: unknown): string[] {
	return list(v).flatMap((s) => {
		if (!s || typeof s !== 'object') return toLines(s);
		const { text, name, itemListElement } = s as Node;
		if (itemListElement) return steps(itemListElement);
		return [oneLine(text ?? name)].filter(Boolean);
	});
}

function image(v: unknown): string | null {
	const first = list(v)[0];
	const src = first && typeof first === 'object' ? (first as Node).url : first;
	return typeof src === 'string' ? src : null;
}

function toDraft(r: Node): ImportDraft {
	const prep = isoMinutes(r.prepTime);
	const cook = isoMinutes(r.cookTime);
	const total = isoMinutes(r.totalTime);
	const title = oneLine(r.name);
	const description = toLines(r.description).join('\n');
	return {
		title,
		description: description === title ? '' : description,
		servings: Number(list(r.recipeYield).join(' ').match(/\d+/)?.[0]) || null,
		prep_min: prep,
		// Many sites (rimi.ee) give only the total: keep it, so the time filters still work.
		cook_min: cook ?? (total && total > (prep ?? 0) ? total - (prep ?? 0) : null),
		category: '',
		links: [],
		image_url: image(r.image),
		steps: steps(r.recipeInstructions).join('\n'),
		notes: '',
		// rimi.ee writes plurals as "4 pakk (-i) Riisinuudlid".
		ingredients: list(r.recipeIngredient)
			.map((i) => oneLine(i).replace(/ \(-\p{L}+\)/gu, ''))
			.filter(Boolean),
		tags: []
	};
}

/** The page's recipe, or null if it has none with a title, ingredients and steps. */
export function recipeFromJsonLd(html: string): ImportDraft | null {
	const found = [...html.matchAll(SCRIPT)].flatMap((m) => recipes(parse(m[1]))).map(toDraft);
	return found.find((d) => d.title && d.ingredients.length && d.steps) ?? null;
}
