// Recipe types, API calls and the small helpers the pages share.
import { api } from './api';

export type Ingredient = { amount: string; unit: string; food: string; note: string };
export type RecipeSummary = {
	id: number;
	title: string;
	prep_min: number | null;
	cook_min: number | null;
	tags: string[];
	stars: number | null;
	/** YYYY-MM-DD, or null if never made. */
	last_cooked: string | null;
};
export type Recipe = RecipeSummary & {
	description: string;
	servings: number | null;
	source_url: string | null;
	image_url: string | null;
	steps: string;
	notes: string;
	ingredients: Ingredient[];
	updated_at: string;
	/** Days it was made, newest first. */
	cooked: string[];
};
export type Cooking = Pick<Recipe, 'stars' | 'cooked'>;
/** What the form sends: ingredients as lines, which the Worker splits up. */
export type RecipeDraft = Omit<
	Recipe,
	'id' | 'ingredients' | 'updated_at' | 'stars' | 'last_cooked' | 'cooked'
> & {
	ingredients: string[];
};

const body = (d: RecipeDraft) => JSON.stringify(d);
/** query: the list page's filters, as writeFilters() gives them. */
export const listRecipes = (query = '') =>
	api<RecipeSummary[]>(`/api/recipes${query && '?' + query}`);
export const listTags = () => api<string[]>('/api/tags');
export const getRecipe = (id: number) => api<Recipe>(`/api/recipes/${id}`);
export const createRecipe = (d: RecipeDraft) =>
	api<{ id: number }>('/api/recipes', { method: 'POST', body: body(d) });
export const updateRecipe = (id: number, d: RecipeDraft) =>
	api<{ id: number }>(`/api/recipes/${id}`, { method: 'PUT', body: body(d) });
/** Reads the recipe on a web page. `by`: its own recipe data, or the AI. Saves nothing. */
export type Imported = { by: 'page' | 'ai'; recipe: RecipeDraft };
export const importRecipe = (url: string) =>
	api<Imported>('/api/import', { method: 'POST', body: JSON.stringify({ url }) });
export const deleteRecipe = (id: number) => api(`/api/recipes/${id}`, { method: 'DELETE' });

export const rateRecipe = (id: number, stars: number | null) =>
	api<Cooking>(`/api/recipes/${id}/rating`, { method: 'PUT', body: JSON.stringify({ stars }) });
export const markCooked = (id: number, on: string) =>
	api<Cooking>(`/api/recipes/${id}/cooked`, { method: 'POST', body: JSON.stringify({ on }) });
export const unmarkCooked = (id: number, on: string) =>
	api<Cooking>(`/api/recipes/${id}/cooked/${on}`, { method: 'DELETE' });

/** Today as YYYY-MM-DD in the cook's own time zone. */
export const today = (now = new Date()) =>
	new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);

/** "Made today", "Made 12 days ago", "Never made". */
export function madeAgo(day: string | null, now = new Date()): string {
	if (!day) return 'Never made';
	const days = Math.round((Date.parse(today(now)) - Date.parse(day)) / 86_400_000);
	if (days <= 0) return 'Made today';
	if (days === 1) return 'Made yesterday';
	return days < 60 ? `Made ${days} days ago` : `Made ${Math.round(days / 30)} months ago`;
}

export const formatIngredient = (i: Ingredient) =>
	[i.amount, i.unit, i.food].filter(Boolean).join(' ') + (i.note ? ` (${i.note})` : '');

/** "1 h 20 min" from minutes; '' when unknown. */
export function minutes(m: number | null): string {
	if (!m) return '';
	const h = Math.floor(m / 60);
	return [h && `${h} h`, m % 60 && `${m % 60} min`].filter(Boolean).join(' ');
}

export const lines = (text: string) =>
	text
		.split('\n')
		.map((l) => l.trim())
		.filter(Boolean);

const FRACTIONS: Record<string, number> = {
	'½': 0.5,
	'¼': 0.25,
	'¾': 0.75,
	'⅓': 1 / 3,
	'⅔': 2 / 3,
	'⅛': 0.125
};
const NUMBER = /(\d+)\/(\d+)|(\d+(?:[.,]\d+)?)?\s?([½¼¾⅓⅔⅛])|\d+(?:[.,]\d+)?/g;

/** Multiplies every number in an amount ("2–3", "1¼", "0,5", "1/2") by factor. */
export function scaleAmount(amount: string, factor: number): string {
	if (factor === 1) return amount;
	return amount.replace(NUMBER, (m, num?: string, den?: string, whole?: string, frac?: string) => {
		const n = num
			? Number(num) / Number(den)
			: frac
				? Number((whole ?? '0').replace(',', '.')) + FRACTIONS[frac]
				: Number(m.replace(',', '.'));
		const v = n * factor;
		return v.toLocaleString('et', { maximumFractionDigits: v < 10 ? 1 : 0 });
	});
}
