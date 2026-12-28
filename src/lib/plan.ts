// Week plan: API calls and day arithmetic on YYYY-MM-DD strings.
import { api } from './api';
import { lang, t } from './lang.svelte';

/** A dish on a day: planned, made, or both. */
export type Planned = {
	/** null: made that day without being planned. */
	id: number | null;
	day: string;
	recipe_id: number;
	title: string;
	servings: number | null;
	/** Its ingredients are already on the shopping list. */
	listed: boolean;
	/** Somebody in the home made it that day. */
	made: boolean;
};

export const getPlan = (from: string, to: string) =>
	api<Planned[]>(`/api/plan?from=${from}&to=${to}`);
/** "1 serving", "3,2 servings". */
export const servingsText = (n: number) => {
	const text = n.toLocaleString('et', { maximumFractionDigits: 1 });
	return text === '1' ? t('1 serving') : t('{n} servings', { n: text });
};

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

/** Days from today to a day; negative when it has passed. */
export const daysUntil = (day: string, today: string) =>
	Math.round((Date.parse(day) - Date.parse(today)) / 86_400_000);

/** "Monday" or "Mon", and "14 Dec", in the app's language. */
export function weekday(day: string, length: 'long' | 'short' = 'long') {
	const name = new Date(day).toLocaleDateString(lang.locale, { weekday: length, timeZone: 'UTC' });
	return name[0].toUpperCase() + name.slice(1); // Estonian writes them in lower case
}
export const dayMonth = (day: string) =>
	new Date(day).toLocaleDateString(lang.locale, {
		day: 'numeric',
		month: 'short',
		timeZone: 'UTC'
	});
