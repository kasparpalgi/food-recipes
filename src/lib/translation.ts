// A recipe's own text in the app's language: the AI makes it the first time, the Worker keeps it.
import { api } from './api';
import type { Ingredient, Recipe } from './recipes';

type Texts = Pick<Recipe, 'title' | 'description' | 'category' | 'steps' | 'notes'>;
/** null: the recipe is in the app's language already. */
export type Translation = (Texts & { ingredients: Pick<Ingredient, 'food' | 'note'>[] }) | null;

/** Slow the first time: the AI writes it. */
export const translateRecipe = (id: number) => api<Translation>(`/api/recipes/${id}/translation`);

/** The recipe in the translation's words, with its own amounts and units. */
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
