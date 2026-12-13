// The shopping list API. Changes answer with the whole list, as adding may merge lines.
import { api } from './api';

/** key and name: see foodName(). */
export type ShoppingItem = {
	id: number;
	key: string;
	name: string;
	amount: string;
	ticked: boolean;
};

const post = (body: object) =>
	api<ShoppingItem[]>('/api/shopping', { method: 'POST', body: JSON.stringify(body) });

export const getShopping = () => api<ShoppingItem[]>('/api/shopping');
export const shopText = (text: string) => post({ text });
/** servings null: as the recipe is written. */
export const shopRecipe = (recipe: number, servings: number | null) => post({ recipe, servings });
/** Planned dishes in these days that are not on the list yet. */
export const shopDays = (from: string, to: string) => post({ from, to });
export const tickItem = (id: number, ticked: boolean) =>
	api(`/api/shopping/${id}`, { method: 'PUT', body: JSON.stringify({ ticked }) });
export const clearTicked = () => api<ShoppingItem[]>('/api/shopping/ticked', { method: 'DELETE' });
