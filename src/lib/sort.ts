// The order of the recipe list. The Worker sends it by title; the app puts it in the chosen order.
import { starsOf } from './best';
import type { Sort } from './filters';
import type { ListedRecipe } from './recipes';

/** Each recipe draws its place once per opening of the app: the order is new every time, but
 *  stays put while filtering and on the way back from a recipe. */
const drawn = new Map<number, number>();
function draw(id: number) {
	if (!drawn.has(id)) drawn.set(id, Math.random());
	return drawn.get(id)!;
}

/** Smallest first. */
const KEY: Record<Sort, (r: ListedRecipe, everyone: boolean) => number | string> = {
	random: (r) => draw(r.id),
	newest: (r) => -r.id,
	stars: (r, everyone) => -starsOf(r, everyone),
	// Without times we can't tell it's quick.
	quick: (r) => (r.prep_min ?? 0) + (r.cook_min ?? 0) || Infinity,
	// Never made comes first.
	idle: (r) => r.last_cooked ?? '',
	title: () => 0
};

/** list comes sorted by title, so ties stay in that order. everyone: rank by the average instead
 *  of my stars. */
export function sortRecipes(list: ListedRecipe[], sort: Sort, everyone: boolean): ListedRecipe[] {
	return list
		.map((r) => ({ r, key: KEY[sort](r, everyone) }))
		.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
		.map(({ r }) => r);
}
