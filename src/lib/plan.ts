// Week plan: API calls and day arithmetic on YYYY-MM-DD strings.
import { api } from './api';

export type Planned = {
	id: number;
	day: string;
	recipe_id: number;
	title: string;
	servings: number | null;
	/** Its ingredients are already on the shopping list. */
	listed: boolean;
};

export const getPlan = (from: string, to: string) =>
	api<Planned[]>(`/api/plan?from=${from}&to=${to}`);
/** servings null: as the recipe is written. */
export const planRecipe = (day: string, recipe: number, servings: number | null = null) =>
	api('/api/plan', { method: 'POST', body: JSON.stringify({ day, recipe, servings }) });
export const unplan = (id: number) => api(`/api/plan/${id}`, { method: 'DELETE' });

export const addDays = (day: string, n: number) =>
	new Date(Date.parse(day) + n * 86_400_000).toISOString().slice(0, 10);

/** The Monday of the week a day is in. */
export const mondayOf = (day: string) => addDays(day, -((new Date(day).getUTCDay() + 6) % 7));

/** The seven days from one day on. */
export const sevenDays = (from: string) => [0, 1, 2, 3, 4, 5, 6].map((n) => addDays(from, n));

/** "Monday" or "Mon", and "14 Dec". */
export const weekday = (day: string, length: 'long' | 'short' = 'long') =>
	new Date(day).toLocaleDateString('en-GB', { weekday: length, timeZone: 'UTC' });
export const dayMonth = (day: string) =>
	new Date(day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
