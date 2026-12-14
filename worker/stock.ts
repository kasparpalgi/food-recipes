// The home's own recipes, ranked by what is at home: first what uses up the foods picked to use
// up, then what misses the fewest foods. No AI: it only chooses among the best of these.
import { VISIBLE } from './access';
import { foodOf, shoppingLines, type Line } from './foods';
import type { Ingredient } from './ingredients';

/** Missing, these don't count: every kitchen has them. Keys from src/lib/food-names.ts. */
const BASICS = new Set(['sool', 'must pipar', 'õli', 'oliiviõli', 'suhkur']);

export type Stock = { id: number; key: string; name: string; expires: string | null };
export type Dish = { id: number; title: string; minutes: number | null; foods: Line[] };
export type Ranked = Omit<Dish, 'foods'> & { uses: string[]; missing: string[] };

/** use: the stock to use up. A recipe without ingredients can't be judged, so it is left out. */
export function rank(dishes: Dish[], stock: Stock[], use: Stock[]): Ranked[] {
	const have = new Set(stock.map((s) => s.key));
	const useUp = new Map(use.map((s) => [s.key, s.name]));
	return dishes
		.filter((d) => d.foods.length)
		.map(({ foods, ...d }) => {
			const keys = [...new Map(foods.map((f) => [f.key, f.name]))];
			return {
				...d,
				uses: keys.filter(([k]) => useUp.has(k)).map(([k]) => useUp.get(k)!),
				missing: keys.filter(([k]) => !have.has(k) && !BASICS.has(k)).map(([, name]) => name)
			};
		})
		.sort((a, b) => b.uses.length - a.uses.length || a.missing.length - b.missing.length);
}

export async function loadStock(db: D1Database, home: number) {
	const sql =
		'SELECT id, key, name, expires FROM pantry WHERE home_id = ? ORDER BY expires IS NULL, expires';
	// By its name: a food saved before the app knew how else it is written.
	const { results } = await db.prepare(sql).bind(home).all<Stock>();
	return results.map((s) => ({ ...s, key: foodOf(s.name).key }));
}

export async function loadDishes(db: D1Database, home: number): Promise<Dish[]> {
	type Row = { id: number; title: string; prep_min: number | null; cook_min: number | null };
	const [recipes, lines] = await db.batch<Row & Ingredient & { recipe_id: number }>([
		db
			.prepare(`SELECT r.id, r.title, r.prep_min, r.cook_min FROM recipes r WHERE ${VISIBLE}`)
			.bind(home),
		db
			.prepare(
				`SELECT i.recipe_id, i.amount, i.unit, i.food, i.note FROM ingredients i
				 JOIN recipes r ON r.id = i.recipe_id WHERE ${VISIBLE}`
			)
			.bind(home)
	]);
	return recipes.results.map((r) => ({
		id: r.id,
		title: r.title,
		minutes:
			r.prep_min === null && r.cook_min === null ? null : (r.prep_min ?? 0) + (r.cook_min ?? 0),
		foods: lines.results.filter((l) => l.recipe_id === r.id).flatMap((l) => shoppingLines(l))
	}));
}
