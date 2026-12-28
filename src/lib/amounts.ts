// Amounts are text ("2–3", "1¼", "0,5"). Scales them for the recipe page and sums them for
// the shopping list. Shared by the app and the Worker.

const FRACTIONS: Record<string, number> = {
	'½': 0.5,
	'¼': 0.25,
	'¾': 0.75,
	'⅓': 1 / 3,
	'⅔': 2 / 3,
	'⅛': 0.125
};
// "1 1/2" is one number, as is "1½".
const NUMBER = /(?:(\d+)\s+)?(\d+)\/(\d+)|(\d+(?:[.,]\d+)?)?\s?([½¼¾⅓⅔⅛])|\d+(?:[.,]\d+)?/g;

function value([m, ones, num, den, whole, frac]: (string | undefined)[]): number {
	if (num) return Number(ones ?? 0) + Number(num) / Number(den);
	if (frac) return Number((whole ?? '0').replace(',', '.')) + FRACTIONS[frac];
	return Number(m!.replace(',', '.'));
}

/** Every number in a text: "1 1/2–2" is [1.5, 2]. */
export const numbersIn = (text: string) => [...text.matchAll(NUMBER)].map(value);

/** Multiplies every number in an amount ("2–3", "1¼", "0,5", "1/2") by factor. */
export function scaleAmount(amount: string, factor: number): string {
	if (factor === 1) return amount;
	return amount.replace(NUMBER, (...m: string[]) => {
		const v = value(m.slice(0, 6)) * factor;
		// A tiny amount keeps its first digit: 0,03 tl of yeast is not 0.
		if (v < 0.1) return v.toLocaleString('et', { maximumSignificantDigits: 1 });
		return v.toLocaleString('et', { maximumFractionDigits: v < 10 ? 1 : 0 });
	});
}

/** A note that is only an amount ("142 g") changes with the rest; any other stays as written. */
export const scaleNote = (note: string, factor: number) =>
	/^~?[\d\s.,/–½¼¾⅓⅔⅛-]*\d\s?(?:k?g|[mcd]?l)$/i.test(note) ? scaleAmount(note, factor) : note;

// Spellings and sizes that add up: unit → [unit it is summed in, how many of those].
const UNITS: Record<string, [string, number]> = {
	kg: ['g', 1000],
	mg: ['g', 0.001],
	cl: ['ml', 10],
	dl: ['ml', 100],
	l: ['ml', 1000],
	liiter: ['ml', 1000],
	litre: ['ml', 1000],
	litres: ['ml', 1000],
	liter: ['ml', 1000],
	liters: ['ml', 1000],
	gms: ['g', 1],
	gram: ['g', 1],
	grams: ['g', 1],
	liitrit: ['ml', 1000],
	spl: ['sl', 1],
	tbsp: ['sl', 1],
	tablespoon: ['sl', 1],
	tablespoons: ['sl', 1],
	// German, Finnish, Swedish and Danish spoons.
	el: ['sl', 1],
	rkl: ['sl', 1],
	msk: ['sl', 1],
	spsk: ['sl', 1],
	tsk: ['tl', 1],
	tsp: ['tl', 1],
	teaspoon: ['tl', 1],
	teaspoons: ['tl', 1],
	tk: ['', 1],
	klaasi: ['klaas', 1],
	paki: ['pakk', 1],
	purki: ['purk', 1],
	peotäit: ['peotäis', 1],
	viilu: ['viil', 1],
	cups: ['cup', 1],
	cloves: ['clove', 1],
	slices: ['slice', 1]
};
/** What a unit is summed in: "tbsp" and "spl" are both "sl". */
export const unitOf = (unit: string) => UNITS[unit.toLowerCase()]?.[0] ?? unit;
const BIG: Record<string, string> = { g: 'kg', ml: 'l' };
/** For "Soola" with no number: you need it, nobody said how much. */
const SOME = 'some';

const show = (n: number) =>
	n.toLocaleString('et', { maximumFractionDigits: n < 10 ? 2 : 0, useGrouping: false });

/** "680–910 g"; from 1000 on in kg and l. */
export function range(lo: number, hi: number, unit: string): string {
	if (BIG[unit] && lo >= 1000) [lo, hi, unit] = [lo / 1000, hi / 1000, BIG[unit]];
	const n = show(lo) === show(hi) ? show(lo) : `${show(lo)}–${show(hi)}`;
	return unit ? `${n} ${unit}` : n;
}

/** The sum for each unit, as [from, to]. some: one of them had no number. */
export function addUp(amounts: string[]) {
	const sums = new Map<string, [number, number]>();
	let some = false;
	for (const part of amounts.flatMap((a) => a.split(' + '))) {
		const found = [...part.matchAll(NUMBER)];
		const last = found.at(-1);
		if (!last) {
			some = true;
			continue;
		}
		const raw = part.slice(last.index + last[0].length).trim();
		const [unit, times] = UNITS[raw.toLowerCase()] ?? [raw, 1];
		const [lo, hi] = sums.get(unit) ?? [0, 0];
		sums.set(unit, [lo + value(found[0]) * times, hi + value(last) * times]);
	}
	return { sums, some };
}

/**
 * Sums amounts with their units: "500 g", "1 kg" → "1,5 kg". Units that don't add up stay
 * side by side ("2 sl + 50 g"), and no amount next to a real one becomes "+ some".
 * factor scales the sum; it is rounded only at the end.
 */
export function sumAmounts(amounts: string[], factor = 1): string {
	const { sums, some } = addUp(amounts);
	const out = [...sums].map(([unit, [lo, hi]]) => range(lo * factor, hi * factor, unit));
	if (some && out.length) out.push(SOME);
	return out.join(' + ');
}

/** One amount as [unit, how many], the middle of a range; null when it is not one clear amount. */
export function measure(amount: string): [string, number] | null {
	const { sums, some } = addUp([amount]);
	const [only, ...more] = sums;
	if (!only || more.length || some) return null;
	const [unit, [lo, hi]] = only;
	const n = (lo + hi) / 2;
	return n > 0 ? [unit, n] : null;
}

/** How many times a recipe that takes `need` ("500 g") can be made of what I have: "400", in the
 *  recipe's unit, or "0,4 kg". null when that doesn't say. */
export function factorFor(have: string, need: string, unit: string): number | null {
	const [a, b] = [measure(/\p{L}/u.test(have) ? have : `${have} ${unit}`), measure(need)];
	return a && b && a[0] === b[0] ? a[1] / b[1] : null;
}
