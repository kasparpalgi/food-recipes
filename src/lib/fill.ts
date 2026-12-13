// Puts the AI's answer into the recipe form: only into what is still empty.
import { t } from './lang.svelte';
import type { Filled, Link } from './recipes';

/** The form's own values: lists are text while you type. */
export type FormValues = {
	category: string;
	description: string;
	servings: number | null;
	prep_min: number | null;
	cook_min: number | null;
	ingredients: string;
	steps: string;
	notes: string;
	tags: string;
	links: Link[];
	image_url: string;
};

/** Changes f and returns the names of what it filled in. */
export function fillEmpty(f: FormValues, a: Filled, hasPicture: boolean): string[] {
	const found: [string, keyof FormValues, unknown][] = [
		['Category', 'category', a.category],
		['Description', 'description', a.description],
		['Servings', 'servings', a.servings],
		['Prep time', 'prep_min', a.prep_min],
		['Cook time', 'cook_min', a.cook_min],
		['Ingredients', 'ingredients', a.ingredients?.join('\n')],
		['Steps', 'steps', a.steps],
		['Notes', 'notes', a.notes],
		['Tags', 'tags', a.tags?.map((tag) => t(tag)).join(', ')],
		['Link', 'links', a.links?.length ? a.links : null],
		['Picture', 'image_url', hasPicture ? null : a.image_url]
	];
	const empty = (v: string | number | Link[] | null) =>
		Array.isArray(v) ? !v.some((l) => l.url.trim()) : v == null || !String(v).trim();
	return found
		.filter(([, key, value]) => empty(f[key]) && value != null && value !== '')
		.map(([name, key, value]) => {
			Object.assign(f, { [key]: value });
			return t(name);
		});
}
