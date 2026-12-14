// Puts the AI's answer into the recipe form: only into what is still empty. Links are added.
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
	type Field = Exclude<keyof FormValues, 'links'>;
	const found: [string, Field, unknown][] = [
		['Category', 'category', a.category],
		['Description', 'description', a.description],
		['Servings', 'servings', a.servings],
		['Prep time', 'prep_min', a.prep_min],
		['Cook time', 'cook_min', a.cook_min],
		['Ingredients', 'ingredients', a.ingredients?.join('\n')],
		['Steps', 'steps', a.steps],
		['Notes', 'notes', a.notes],
		['Tags', 'tags', a.tags?.map((tag) => t(tag)).join(', ')],
		['Picture', 'image_url', hasPicture ? null : a.image_url]
	];
	const empty = (v: FormValues[Field]) => v == null || !String(v).trim();
	const names = found
		.filter(([, key, value]) => empty(f[key]) && value != null && value !== '')
		.map(([name, key, value]) => {
			Object.assign(f, { [key]: value });
			return t(name);
		});
	const have = f.links.filter((l) => l.url.trim());
	const more = (a.links ?? []).filter((l) => !have.some((h) => h.url === l.url));
	if (more.length) {
		f.links = [...have, ...more];
		names.push(t('Links'));
	}
	return names;
}
