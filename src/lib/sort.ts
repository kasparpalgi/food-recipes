// The list's order: `?sort=` in the URL, sorted here on the list the Worker sent (A–Z, by title).
// Left out it is random: a new order each time the app opens, kept while it stays open.
import type { ListedRecipe } from './recipes';

export const SORTS = ['random', 'new', 'stars', 'quick', 'idle', 'title'] as const;
export type Sort = (typeof SORTS)[number];

type Params = Pick<URLSearchParams, 'get'>;
export const readSort = (p: Params): Sort => SORTS.find((s) => s === p.get('sort')) ?? 'random';

/** One per app load, so the random order holds while filtering and coming back. */
const SEED = (Math.random() * 2 ** 32) >>> 0;

/** A recipe's place in the random order: its id, scrambled by the seed. */
function mix(id: number, seed: number) {
	let h = Math.imul(id ^ seed, 0x85ebca6b);
	h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
	return (h ^ (h >>> 16)) >>> 0;
}

/** Missing values (no stars, no times) go last; ties keep the A–Z order. */
const by = (key: (r: ListedRecipe) => number | null) => (a: ListedRecipe, b: ListedRecipe) =>
	(key(a) ?? Infinity) - (key(b) ?? Infinity) || 0;

/** everyone: rank by the home's average stars, not mine. */
export function sortRecipes(list: ListedRecipe[], sort: Sort, everyone: boolean, seed = SEED) {
	const total = (r: ListedRecipe) =>
		(r.prep_min ?? r.cook_min) ? (r.prep_min ?? 0) + (r.cook_min ?? 0) : null;
	const order = {
		random: by((r) => mix(r.id, seed)),
		new: by((r) => -r.id),
		stars: by((r) => {
			const s = everyone ? r.average : r.stars;
			return s && -s;
		}),
		quick: by(total),
		// Never made comes first: it has waited longest.
		idle: by((r) => (r.last_cooked ? Date.parse(r.last_cooked) : -Infinity)),
		title: null
	}[sort];
	return order ? [...list].sort(order) : list;
}
