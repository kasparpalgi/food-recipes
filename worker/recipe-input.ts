// Checks a recipe from the client. Returns the clean recipe, or the refusal to send back.
import { error, type Params } from './http';
import { parseIngredient, type Ingredient } from './ingredients';

export type Link = { url: string; comment: string };
/** A picture elsewhere on the web: the recipe's (step null), or a step's, by its line from 0. */
export type PictureLink = { url: string; step: number | null };
export type RecipeInput = {
	title: string;
	category: string;
	description: string;
	servings: number | null;
	prep_min: number | null;
	cook_min: number | null;
	links: Link[];
	image_url: string | null;
	/** Beyond image_url. */
	pictures: PictureLink[];
	steps: string;
	notes: string;
	ingredients: Ingredient[];
	tags: string[];
};

class Invalid extends Error {
	constructor(
		message: string,
		readonly params?: Params
	) {
		super(message);
	}
}

function text(v: unknown, field: string, max: number): string {
	if (v == null) return '';
	if (typeof v !== 'string') throw new Invalid('{field} must be text', { field });
	const s = v.trim();
	if (s.length > max) throw new Invalid('{field} is too long (max {max})', { field, max });
	return s;
}

function int(v: unknown, field: string): number | null {
	if (v == null || v === '') return null;
	if (!Number.isInteger(v) || (v as number) < 0 || (v as number) > 100_000)
		throw new Invalid('{field} must be a whole number', { field });
	return v as number;
}

// Only http(s): these end up in <a href> and <img src>.
function url(v: unknown, field: string): string | null {
	const s = text(v, field, 2000);
	if (!s) return null;
	if (!/^https?:\/\//i.test(s) || !URL.canParse(s))
		throw new Invalid('{field} must start with http:// or https://', { field });
	return s;
}

function list(v: unknown, field: string, max: number): unknown[] {
	if (v == null) return [];
	if (!Array.isArray(v)) throw new Invalid('{field} must be a list', { field });
	if (v.length > max) throw new Invalid('{field}: at most {max}', { field, max });
	return v;
}

const lines = (v: unknown, field: string, maxItems: number, maxLen: number) =>
	list(v, field, maxItems)
		.map((x) => text(x, field, maxLen))
		.filter(Boolean);

/** A row without an address is dropped. */
function links(v: unknown): Link[] {
	return list(v, 'Links', 20).flatMap((l) => {
		const { url: address, comment } = (l ?? {}) as Record<string, unknown>;
		const clean = url(address, 'Link');
		return clean ? [{ url: clean, comment: text(comment, 'Comment', 500) }] : [];
	});
}

/** Left out: none. A row without an address is dropped. */
function pictures(v: unknown): PictureLink[] {
	return list(v, 'Pictures', 60).flatMap((p) => {
		const { url: address, step } = (p ?? {}) as Record<string, unknown>;
		const clean = url(address, 'Image link');
		const n = int(step, 'Step');
		if (n !== null && n > 199)
			throw new Invalid('{field} must be a whole number', { field: 'Step' });
		return clean ? [{ url: clean, step: n }] : [];
	});
}

export function readRecipe(body: unknown): RecipeInput | Response {
	try {
		const b = (body ?? {}) as Record<string, unknown>;
		const title = text(b.title, 'Title', 200);
		if (!title) return error('Title is required', 400);
		const tags = lines(b.tags, 'Tags', 30, 40).map((t) => t.toLowerCase());
		return {
			title,
			category: text(b.category, 'Category', 60),
			description: text(b.description, 'Description', 5000),
			servings: int(b.servings, 'Servings'),
			prep_min: int(b.prep_min, 'Prep time'),
			cook_min: int(b.cook_min, 'Cook time'),
			links: links(b.links),
			image_url: url(b.image_url, 'Image link'),
			pictures: pictures(b.pictures),
			steps: text(b.steps, 'Steps', 30_000),
			notes: text(b.notes, 'Notes', 10_000),
			ingredients: lines(b.ingredients, 'Ingredients', 150, 300).map((line) => {
				const i = parseIngredient(line);
				return i.food ? i : { amount: '', unit: '', food: line, note: '' };
			}),
			tags: [...new Set(tags)]
		};
	} catch (e) {
		if (e instanceof Invalid) return error(e.message, 400, e.params);
		throw e;
	}
}
