// Recipe types, API calls and the small helpers the pages share.
import { api } from './api';

export type Ingredient = { amount: string; unit: string; food: string; note: string };
export type RecipeSummary = {
	id: number;
	title: string;
	prep_min: number | null;
	cook_min: number | null;
	tags: string[];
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
};
/** What the form sends: ingredients as lines, which the Worker splits up. */
export type RecipeDraft = Omit<Recipe, 'id' | 'ingredients' | 'updated_at'> & {
	ingredients: string[];
};

const body = (d: RecipeDraft) => JSON.stringify(d);
export const listRecipes = () => api<RecipeSummary[]>('/api/recipes');
export const getRecipe = (id: number) => api<Recipe>(`/api/recipes/${id}`);
export const createRecipe = (d: RecipeDraft) =>
	api<{ id: number }>('/api/recipes', { method: 'POST', body: body(d) });
export const updateRecipe = (id: number, d: RecipeDraft) =>
	api<{ id: number }>(`/api/recipes/${id}`, { method: 'PUT', body: body(d) });
export const deleteRecipe = (id: number) => api(`/api/recipes/${id}`, { method: 'DELETE' });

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
