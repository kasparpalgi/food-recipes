// Turns recipe ingredients into shopping lines and merges the same food into one.
import { sumAmounts } from '../src/lib/amounts';
import { FOODS, type Food } from '../src/lib/food-names';
import type { Ingredient } from './ingredients';

export type Line = Food & { amount: string };

// Size and state words: they don't make it another thing to buy. A known form wins over them:
// "ground beef" is not beef.
const SKIP = new Set(
	(
		'suur suurt suured suuri suurem suuremat väike väikest väikesed väikeseid keskmine keskmist ' +
		'värske värsket värsked värskeid pisikesi noori veidi vähe pisut natuke ohtralt ' +
		'koorimata kooritud kooritult hakitud tükeldatud jahvatatud kuivatatud külmutatud terve tervet ' +
		'small medium large big fresh warm cold peeled unpeeled chopped dried frozen ground whole'
	).split(' ')
);

/** Without spaces: "loorberi leht" and "loorberileht" are one food. */
const squash = (s: string) => s.replaceAll(' ', '');
const SQUASHED = new Map([...FOODS].map(([form, f]) => [squash(form), f]));
const bare = (lower: string) =>
	squash(
		lower
			.split(' ')
			.filter((w) => !SKIP.has(w))
			.join(' ')
	);

/** A food the app knows, however it is written; undefined for any other. */
export const known = (food: string): Food | undefined =>
	FOODS.get(food.toLowerCase()) ?? SQUASHED.get(bare(food.toLowerCase()));

/** The food a name means. One the app doesn't know is itself, by its name without size words. */
export const foodOf = (food: string): Food =>
	known(food) ?? { key: bare(food.toLowerCase()) || food.toLowerCase(), name: food };

/** One ingredient as shopping lines: usually one, none for water, two for "soola ja pipart". */
export function shoppingLines(i: Ingredient, factor = 1): Line[] {
	let { unit, food } = i;
	// "2 küüslauguküünt", "3 garlic cloves": the clove is the unit.
	const clove = food.match(/^(?:küüslaugu(küüs|küünt)|garlic (cloves?))$/i);
	if (clove && !unit) [unit, food] = [clove[1] ?? clove[2], clove[1] ? 'küüslauk' : 'garlic'];

	// Split a list only when every part is a food we know: "punast ja kollast paprikat" is not.
	const parts = i.amount ? [] : food.split(/,\s*|\s+(?:ja|and)\s+/).map(known);
	const foods = parts.length > 1 && parts.every((f) => f) ? (parts as Food[]) : [foodOf(food)];
	const amount = sumAmounts([`${i.amount} ${unit}`], factor);
	return foods.filter((f) => f.key !== 'vesi').map((f) => ({ ...f, amount }));
}

/** One line per food, in order of first appearance. */
export function mergeLines(lines: Line[]): Line[] {
	const out = new Map<string, Line>();
	for (const l of lines) {
		const same = out.get(l.key);
		out.set(l.key, same ? { ...same, amount: sumAmounts([same.amount, l.amount]) } : l);
	}
	return [...out.values()];
}
