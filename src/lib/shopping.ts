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
/** servings null: as the recipe is written; of one that doesn't say for how many, how many times
 *  to make it. line: only that ingredient, by its place. */
export const shopRecipe = (recipe: number, servings: number | null, line?: number) =>
	post({ recipe, servings, line });
/** Planned dishes in these days that are not on the list yet. */
export const shopDays = (from: string, to: string) => post({ from, to });
export const tickItem = (id: number, ticked: boolean) =>
	api(`/api/shopping/${id}`, { method: 'PUT', body: JSON.stringify({ ticked }) });
/** Off the list, bought or not. */
export const deleteItem = (id: number) =>
	api<ShoppingItem[]>(`/api/shopping/${id}`, { method: 'DELETE' });
export const clearTicked = () => api<ShoppingItem[]>('/api/shopping/ticked', { method: 'DELETE' });
/** What is in the basket goes to the pantry and off the list. */
export const stockTicked = () =>
	api<ShoppingItem[]>('/api/shopping/ticked/pantry', { method: 'POST' });
