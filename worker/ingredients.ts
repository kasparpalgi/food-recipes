// Splits an ingredient line ("2–3 sl jahu (nisu)") into amount, unit, food and note.
export type Ingredient = { amount: string; unit: string; food: string; note: string };

// Metric, Estonian, English. Lower case.
const UNITS = new Set(
	(
		'g kg mg ml cl dl l ' +
		'tl sl spl tk klaas klaasi pakk paki purk purki peotäis peotäit punt kimp viil viilu tera ' +
		'küüs küünt näpuotsatäis liiter liitrit ' +
		'tsp tbsp cup cups oz lb pinch clove cloves slice slices'
	).split(' ')
);

const NUM = String.raw`(?:\d+\/\d+|\d+(?:[.,]\d+)?(?:\s?[½¼¾⅓⅔⅛])?|[½¼¾⅓⅔⅛])`;
const AMOUNT = new RegExp(String.raw`^(${NUM}(?:\s?[–-]\s?${NUM})?)\s*`);

export function parseIngredient(line: string): Ingredient {
	let rest = line.trim().replace(/\s+/g, ' ');
	let note = '';
	const paren = rest.match(/^(.+?)\s*\(([^()]*)\)$/);
	if (paren) [, rest, note] = paren;

	let amount = '';
	const a = rest.match(AMOUNT);
	if (a) {
		amount = a[1].replace(/\s?([–-])\s?/, '–');
		rest = rest.slice(a[0].length);
	}

	let unit = '';
	const u = rest.match(/^(\p{L}+)\.?(?:\s+|$)/u);
	if (amount && u && UNITS.has(u[1].toLowerCase())) {
		unit = u[1];
		rest = rest.slice(u[0].length);
	}

	// Nothing left but a unit-like word ("2 tk"): keep it as the food.
	if (!rest.trim()) [rest, unit] = [unit, ''];
	return { amount, unit, food: rest.trim(), note: note.trim() };
}
