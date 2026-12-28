// Splits an ingredient line ("2–3 sl jahu (nisu)") into amount, unit, food and note.
export type Ingredient = { amount: string; unit: string; food: string; note: string };

// Metric, Estonian, English, and the spoons and pinches of the neighbours. Lower case.
const UNITS = new Set(
	(
		'g kg mg ml cl dl l ' +
		'tl sl spl tk klaas klaasi pakk paki purk purki peotäis peotäit punt kimp viil viilu tera ' +
		'küüs küünt näpuotsatäis liiter liitrit ' +
		'tsp tbsp cup cups oz lb pinch clove cloves slice slices teaspoon teaspoons tablespoon ' +
		'tablespoons lbs pound pounds ounce ounces pint pints quart quarts stick sticks ' +
		'el rkl msk spsk tsk prise litre litres liter liters gms gram grams'
	).split(' ')
);

// "1 1/2" is one number.
const NUM = String.raw`(?:\d+\s\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?(?:\s?[½¼¾⅓⅔⅛])?|[½¼¾⅓⅔⅛])`;
const AMOUNT = new RegExp(String.raw`^(${NUM}(?:\s?[–-]\s?${NUM})?)\s*`);

export function parseIngredient(line: string): Ingredient {
	// Pages hide zero-width spaces in words ("pound\u200b").
	let rest = line
		.replace(/[\u200b-\u200d\ufeff]/g, '')
		.trim()
		.replace(/\s+/g, ' ');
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
