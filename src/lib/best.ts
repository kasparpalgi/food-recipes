// The "best of each category" view: each category's highest-rated recipe and how many it has.
import type { ListedRecipe } from './recipes';

/** category: the original name, to filter by. label: a kept translation, when its best recipe
 *  has one, else the same as `category`. */
export type BestOf = { category: string; label: string; best: ListedRecipe; count: number };

/** The stars a recipe is ranked by: mine, or the average. 0 when it has none. */
export const starsOf = (r: ListedRecipe, everyone: boolean) =>
	(everyone ? r.average : r.stars) ?? 0;

/** A tie goes to the first in the list. everyone: rank by the home's average instead of my stars.
 *  Recipes without a category come last, under ''. */
export function bestOfEach(list: ListedRecipe[], everyone: boolean): BestOf[] {
	const groups = new Map<string, BestOf>();
	for (const r of list) {
		const key = r.category.trim().toLowerCase();
		const g = groups.get(key);
		if (!g)
			groups.set(key, {
				category: r.category.trim(),
				label: r.category_name ?? r.category.trim(),
				best: r,
				count: 1
			});
		else {
			g.count++;
			if (starsOf(r, everyone) > starsOf(g.best, everyone)) {
				g.best = r;
				g.label = r.category_name ?? g.category;
			}
		}
	}
	return [...groups.values()].sort(
		(a, b) => +!a.category - +!b.category || a.category.localeCompare(b.category)
	);
}
