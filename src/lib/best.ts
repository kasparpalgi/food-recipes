// The "best of each category" view: each category's highest-rated recipe and how many it has.
import type { ListedRecipe } from './recipes';

/** category: the original name, to filter by. label: a kept translation, when its best recipe
 *  has one, else the same as `category`. */
export type BestOf = { category: string; label: string; best: ListedRecipe; count: number };

/** list comes sorted by title, so a tie goes to the first title. everyone: rank by the home's
 *  average instead of my stars. Recipes without a category come last, under ''. */
export function bestOfEach(list: ListedRecipe[], everyone: boolean): BestOf[] {
	const score = (r: ListedRecipe) => (everyone ? r.average : r.stars) ?? 0;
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
			if (score(r) > score(g.best)) {
				g.best = r;
				g.label = r.category_name ?? g.category;
			}
		}
	}
	return [...groups.values()].sort(
		(a, b) => +!a.category - +!b.category || a.category.localeCompare(b.category)
	);
}
