// Recipe types, API calls and the small helpers the pages share.
import { api } from './api';
import type { Lang } from './i18n';
import { imageUrl, type RecipeImage } from './images';
import { t } from './lang.svelte';
import type { Translation } from './translation';

export type Ingredient = {
	amount: string;
	unit: string;
	food: string;
	note: string;
	/** The food and how much of it, for its price; null when the line is nothing to buy, or several. */
	buy: { key: string; amount: string } | null;
};
export type Link = { url: string; comment: string };
/** A picture elsewhere on the web: the recipe's (step null), or a step's, by its line from 0. */
export type PictureLink = { url: string; step: number | null };
export type RecipeSummary = {
	id: number;
	title: string;
	prep_min: number | null;
	cook_min: number | null;
	tags: string[];
	/** Mine. */
	stars: number | null;
	/** Email of who added it, or null when that is me: only they can change it. '' when it is
	 *  someone I share no home with. */
	added_by: string | null;
	/** YYYY-MM-DD, or null if nobody in the home has made it. */
	last_cooked: string | null;
};
/** average: the home's stars. */
export type ListedRecipe = RecipeSummary & {
	/** To filter and group by. */
	category: string;
	/** The category in the app's language, when a kept translation has it; else `category`. */
	category_name: string | null;
	average: number | null;
	/** Its first picture: an uploaded one's key, or a web address. */
	image_key: string | null;
	image_url: string | null;
};
/** A category to filter by (`name`), shown as `label`: a kept translation when one of its
 *  recipes has one, else the same as `name`. */
export type Category = { name: string; label: string };
export type Recipe = RecipeSummary & {
	description: string;
	servings: number | null;
	/** Its one shelf, '' when none. */
	category: string;
	/** The shelf's name in the app's language, when the recipe is shown translated. */
	category_name?: string;
	links: Link[];
	/** A picture elsewhere on the web. */
	image_url: string | null;
	/** Uploaded ones. */
	images: RecipeImage[];
	/** More from the web, beyond image_url. */
	pictures: PictureLink[];
	steps: string;
	notes: string;
	ingredients: Ingredient[];
	updated_at: string;
	/** Days it was made, newest first. */
	cooked: string[];
	/** Stars from the others in my home. */
	others: { email: string; stars: number }[];
	/** My other homes it is in; empty when somebody else added it. */
	homes: number[];
	visibility: Visibility;
	/** A public recipe read by someone it is not shared with: nothing to change, rate or shop. */
	guest?: true;
	/** In the app's language, if one is kept. Left out: none made yet (translateRecipe). */
	translation?: Translation;
	/** The languages with no translation kept yet, the app's first. A guest isn't told. */
	untranslated?: Lang[];
};
/** Who sees it. public: everyone I share a home with, and anyone with the link. homes: only the
 *  homes it is in. me: only me. */
export type Visibility = 'public' | 'homes' | 'me';
export type Cooking = Pick<Recipe, 'stars' | 'cooked'>;
/** What the form sends: ingredients as lines, which the Worker splits up. */
export type RecipeDraft = Pick<
	Recipe,
	| 'title'
	| 'category'
	| 'description'
	| 'servings'
	| 'prep_min'
	| 'cook_min'
	| 'links'
	| 'image_url'
	| 'steps'
	| 'notes'
	| 'tags'
> & {
	ingredients: string[];
	/** Left out: none. */
	pictures?: PictureLink[];
	/** My other homes that get it too. Left out: no change. */
	homes?: number[];
	/** Left out: public. */
	visibility?: Visibility;
};

const body = (d: RecipeDraft) => JSON.stringify(d);
/** The last list that came: on the way back it is there at once, at the same place, and a recipe
 *  page starts with what it says about the recipe. */
export const seen: { query: string; list: ListedRecipe[] | null; categories: Category[] } = {
	query: '',
	list: null,
	categories: []
};
/** query: the list page's filters, as writeFilters() gives them. */
export async function listRecipes(query = ''): Promise<ListedRecipe[]> {
	const list = await api<ListedRecipe[]>(`/api/recipes${query && '?' + query}`);
	Object.assign(seen, { query, list });
	return list;
}
export const listTags = () => api<string[]>('/api/tags');
/** Country codes of the flags in the titles. */
export const listFlags = () => api<string[]>('/api/flags');
export const listCategories = async () =>
	(seen.categories = await api<Category[]>('/api/categories'));
export const getRecipe = (id: number) => api<Recipe>(`/api/recipes/${id}`);
export const createRecipe = (d: RecipeDraft) =>
	api<{ id: number }>('/api/recipes', { method: 'POST', body: body(d) });
export function updateRecipe(id: number, d: RecipeDraft) {
	seen.list = null; // Its title and picture may be the old ones.
	return api<{ id: number }>(`/api/recipes/${id}`, { method: 'PUT', body: body(d) });
}
/** Reads the recipe on a web page. `by`: its own recipe data, or the AI. metric: it was in cups,
 *  pounds or °F before. Saves nothing. */
export type Imported = { by: 'page' | 'ai'; metric: boolean; recipe: RecipeDraft };
export const importRecipe = (url: string) =>
	api<Imported>('/api/import', { method: 'POST', body: JSON.stringify({ url }) });
/** What the AI found for the empty fields; the ones already filled are left out. */
export type Filled = Partial<RecipeDraft>;
export const aiFill = (d: RecipeDraft, has_picture: boolean) =>
	api<Filled>('/api/ai-fill', { method: 'POST', body: JSON.stringify({ ...d, has_picture }) });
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
	if (!day) return t('Never made');
	const days = Math.round((Date.parse(today(now)) - Date.parse(day)) / 86_400_000);
	if (days <= 0) return t('Made today');
	if (days === 1) return t('Made yesterday');
	return days < 60
		? t('Made {n} days ago', { n: days })
		: t('Made {n} months ago', { n: Math.round(days / 30) });
}

export const formatIngredient = (i: Omit<Ingredient, 'buy'>) =>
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

/** The first picture, or null: then the label gets a drawing. */
export function pictureOf(r: ListedRecipe | Recipe): string | null {
	const key = 'images' in r ? r.images.find((i) => i.step === null)?.key : r.image_key;
	return key ? imageUrl({ key }) : r.image_url;
}

/** "mari" for mari@example.com. */
export const nameOf = (email: string) => email.split('@')[0];
