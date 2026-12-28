// Puts the US kitchen's measures in a text in metric: cups, pounds, ounces, inches and °F. Where a
// page gives both ("800g / 28 oz", "375°F (190°C)"), its own metric one stays. Spoons stay too.
import { numbersIn, range } from '../src/lib/amounts';
import { parseIngredient, type Ingredient } from './ingredients';
import type { ImportDraft } from './jsonld';

// "1 1/2", "1-1/2", "1 and 1/2", "1½", "2.5".
const N = String.raw`(?:(?:\d+(?:-|\s+and\s+|\s+))?\d+\/\d+|\d+(?:[.,]\d+)?(?:\s?[½¼¾⅓⅔⅛])?|[½¼¾⅓⅔⅛])`;
const TO = String.raw`(?:\s?[–-]\s?|-?\s+(?:to|or)\s+)`;
const START = String.raw`(?<!\d|\d[\/.,])`;
const SOME = `${START}${N}(?:${TO}${N})?`;
// "9x13", "13 x 9 x 2.5".
const SIZE = String.raw`${START}${N}(?:(?:${TO}|\s?[x×]\s?)${N}){0,2}`;

const POUNDS = String.raw`(?:cups?|fl\.?\s?oz|fluid\s+ounces?|pints?|quarts?|qts?|gallons?|ounces?|oz|pounds?|lbs?|sticks?(?=[^.\n]{0,40}\bbutter))\b(?:(?<=oz|lbs?|qts?)\.)?`;
const INCH = String.raw`(?:[\s-]*inch(?:es)?\b|["″”])`;
const DEGREES = String.raw`\s*(?:(?:[°º˚]|degrees?)?\s*F(?:ahrenheit)?\b|(?:[°º˚]|degrees?)(?!\s*[CF]\b))`;
const IMPERIAL = String.raw`${SIZE}(?:[\s-]*${POUNDS}|${INCH}|${DEGREES})`;
const METRIC = String.raw`${SIZE}[\s-]?(?:(?:k?g|gms?|m?l|[cd]l|[cm]m|grams?|kilos?|lit(?:er|re)s?)\b|(?:[°º˚]|degrees?)?\s?C\b)`;
const ABOUT = String.raw`(?:(?:about|approx\.?)\s+|~)?`;

/** The same measure twice, and which of the two stays. */
const TWICE = [
	`(${METRIC})\\s*[/;]\\s*${ABOUT}${IMPERIAL}`,
	`(${METRIC})\\s*\\(${ABOUT}${IMPERIAL}\\)`,
	`${IMPERIAL}\\s*[/;]\\s*${ABOUT}(${METRIC})`,
	`${IMPERIAL}\\s*\\(${ABOUT}(${METRIC})\\)`
].map((s) => new RegExp(s, 'gi'));

const UNITS: [RegExp, string, number][] = [
	[/^cup/, 'ml', 240],
	[/^fl/, 'ml', 29.6],
	[/^pint/, 'ml', 473],
	[/^q/, 'ml', 946],
	[/^gal/, 'ml', 3785],
	[/^o/, 'g', 28.35],
	[/^(p|lb)/, 'g', 453.6],
	[/^stick/, 'g', 113]
];

/** "1-1/2" and "1 and 1/2" are one number, "1/4-1/2" is two. */
const numbers = (s: string) =>
	numbersIn(s.replace(/(?<![\d/])(\d+)(?:-|\s+and\s+)(?=\d+\/)/g, '$1 '));
// As a cookbook would: "1 lb" is 450 g.
const round = (n: number) => (n < 100 ? n : Number(n.toPrecision(2)));

function weight(all: string, some: string, unit: string, at: number, text: string) {
	const [, to, times] = UNITS.find(([u]) => u.test(unit.toLowerCase()))!;
	const n = numbers(some);
	const out = range(round(n[0] * times), round(n.at(-1)! * times), to);
	// "2 8-ounce packs" are not 2230 g.
	return /\d\s+$/.test(text.slice(0, at)) ? `(${out})` : out;
}

const cm = (n: number) =>
	(n * 2.54).toLocaleString('et', { maximumFractionDigits: n * 2.54 < 5 ? 1 : 0 });
const length = (_: string, size: string) =>
	`${size.replace(/-(?=\s)/g, '').replace(new RegExp(N, 'g'), (n) => cm(numbers(n)[0]))} cm`;

/** An oven to the nearest 10 °C, as its knob has them; meat to the degree. */
function celsius(f: number) {
	const c = ((f - 32) * 5) / 9;
	const step = c < 100 ? 1 : c < 148 ? 5 : 10;
	return Math.round(c / step) * step;
}
function degrees(all: string, some: string) {
	const n = numbers(some);
	// "400 degrees" with no letter: no oven goes to 300 °C.
	if (n[0] < (/F/i.test(all.slice(some.length)) ? 80 : 300)) return all;
	return `${[...new Set(n.map(celsius))].join('–')} °C`;
}

// "1lb 2oz" is 18 oz.
const BOTH = new RegExp(
	`(${START}${N})\\s?(?:lbs?|pounds?)\\.?\\s+(${N})\\s?(?:oz|ounces?)\\b`,
	'gi'
);

export function metricText(text: string): string {
	const whole = text
		.replaceAll('⁄', '/')
		.replace(BOTH, (_, lb: string, oz: string) => `${numbers(lb)[0] * 16 + numbers(oz)[0]} oz`);
	return TWICE.reduce((s, twice) => s.replace(twice, '$1'), whole)
		.replace(new RegExp(`(${SOME})[\\s-]*(${POUNDS})`, 'gi'), weight)
		.replace(new RegExp(`(${SIZE})${INCH}`, 'gi'), length)
		.replace(new RegExp(`(${SOME})${DEGREES}`, 'gi'), degrees);
}

// "1 cup flour, leveled (125 g)", "3/4 cup plus 2 tbsp cocoa (75 g)".
const WEIGHED = new RegExp(
	`^${IMPERIAL}\\s+(?:(?:plus|and|\\+)\\s+${N}\\s+(?:tablespoons?|tbsp|teaspoons?|tsp)\\s+)?([^()]+?)\\s*\\(+(${METRIC})\\)+$`,
	'i'
);

/** An ingredient. The page's own weight at its end is better than a cup in ml. */
export const metricLine = (line: string) => metricText(line.replace(WEIGHED, '$2 $1'));

/** One saved ingredient, split anew if it changed: "1", "pound ground pork" is 450 g of it. */
export function metricIngredient(i: Ingredient): Ingredient {
	const line = [i.amount, i.unit, i.food, i.note && `(${i.note})`].filter(Boolean).join(' ');
	const metric = metricLine(line);
	const split = metric === line ? i : parseIngredient(metric);
	return split.food ? split : i;
}

/** An imported recipe; the same object when it had nothing to change. */
export function metricDraft(d: ImportDraft): ImportDraft {
	const out = {
		...d,
		description: metricText(d.description),
		steps: metricText(d.steps),
		notes: metricText(d.notes),
		ingredients: d.ingredients.map(metricLine)
	};
	return JSON.stringify(out) === JSON.stringify(d) ? d : out;
}
