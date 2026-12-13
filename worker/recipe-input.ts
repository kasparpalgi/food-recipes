// Checks a recipe from the client. Returns the clean recipe, or an error message.
import { parseIngredient, type Ingredient } from './ingredients';

export type RecipeInput = {
	title: string;
	description: string;
	servings: number | null;
	prep_min: number | null;
	cook_min: number | null;
	source_url: string | null;
	image_url: string | null;
	steps: string;
	notes: string;
	ingredients: Ingredient[];
	tags: string[];
};

class Invalid extends Error {}

function text(v: unknown, field: string, max: number): string {
	if (v == null) return '';
	if (typeof v !== 'string') throw new Invalid(`${field} must be text`);
	const s = v.trim();
	if (s.length > max) throw new Invalid(`${field} is too long (max ${max})`);
	return s;
}

function int(v: unknown, field: string): number | null {
	if (v == null || v === '') return null;
	if (!Number.isInteger(v) || (v as number) < 0 || (v as number) > 100_000)
		throw new Invalid(`${field} must be a whole number`);
	return v as number;
}

// Only http(s): these end up in <a href> and <img src>.
function url(v: unknown, field: string): string | null {
	const s = text(v, field, 2000);
	if (!s) return null;
	if (!/^https?:\/\//i.test(s) || !URL.canParse(s))
		throw new Invalid(`${field} must start with http:// or https://`);
	return s;
}

function lines(v: unknown, field: string, maxItems: number, maxLen: number): string[] {
	if (v == null) return [];
	if (!Array.isArray(v)) throw new Invalid(`${field} must be a list`);
	const out = v.map((x) => text(x, field, maxLen)).filter(Boolean);
	if (out.length > maxItems) throw new Invalid(`At most ${maxItems} ${field}`);
	return out;
}

export function readRecipe(body: unknown): RecipeInput | string {
	try {
		const b = (body ?? {}) as Record<string, unknown>;
		const title = text(b.title, 'Title', 200);
		if (!title) return 'Title is required';
		const tags = lines(b.tags, 'tags', 30, 40).map((t) => t.toLowerCase());
		return {
			title,
			description: text(b.description, 'Description', 5000),
			servings: int(b.servings, 'Servings'),
			prep_min: int(b.prep_min, 'Prep time'),
			cook_min: int(b.cook_min, 'Cook time'),
			source_url: url(b.source_url, 'Source link'),
			image_url: url(b.image_url, 'Image link'),
			steps: text(b.steps, 'Steps', 30_000),
			notes: text(b.notes, 'Notes', 10_000),
			ingredients: lines(b.ingredients, 'ingredients', 150, 300).map((line) => {
				const i = parseIngredient(line);
				return i.food ? i : { amount: '', unit: '', food: line, note: '' };
			}),
			tags: [...new Set(tags)]
		};
	} catch (e) {
		if (e instanceof Invalid) return e.message;
		throw e;
	}
}
