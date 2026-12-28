// A recipe's own text in the app's language: the AI makes it the first time, the Worker keeps it.
import { api } from './api';
import type { Lang } from './i18n';
import type { Ingredient, Recipe } from './recipes';

type Texts = Pick<Recipe, 'title' | 'description' | 'category' | 'steps' | 'notes'>;
/** null: the recipe is in the app's language already. Ingredients come in metric (an old one
 *  kept before that has only food and note). */
export type Translation =
	(Texts & { ingredients: Pick<Ingredient, 'food' | 'note' | 'amount' | 'unit'>[] }) | null;

let last: Promise<unknown> = Promise.resolve();
/** Slow the first time: the AI writes it. One at a time, as it takes only a few questions a minute. */
export function translateRecipe(id: number, to: Lang): Promise<Translation> {
	const made = last.then(() => api<Translation>(`/api/recipes/${id}/translation?to=${to}`));
	last = made.catch(() => {});
	return made;
}

/** The recipe in the translation's words and amounts. */
export function translated(r: Recipe, t: NonNullable<Translation>): Recipe {
	return {
		...r,
		title: t.title,
		description: t.description,
		category_name: t.category,
		steps: t.steps,
		notes: t.notes,
		ingredients: r.ingredients.map((i, n) => ({ ...i, ...t.ingredients[n] }))
	};
}
