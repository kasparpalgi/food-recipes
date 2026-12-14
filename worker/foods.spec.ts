import { describe, expect, it } from 'vitest';
import { foodName } from '../src/lib/food-names';
import { mergeLines, shoppingLines } from './foods';
import { parseIngredient } from './ingredients';

/** Ingredient lines → "name: amount", merged. */
const shop = (lines: string[], factor = 1) =>
	mergeLines(lines.flatMap((l) => shoppingLines(parseIngredient(l), factor))).map(
		(l) => `${l.name}: ${l.amount}`
	);

describe('shopping lines', () => {
	it('gives one onion line with the sum, however the recipes word it', () => {
		expect(shop(['2–3 sibulat', '1 keskmine sibul (hakitud)', '1 small onion'])).toEqual([
			'sibul: 4–5'
		]);
		expect(shop(['2 onions', '1 onion'])).toEqual(['onion: 3']);
	});

	it('scales, and adds across units', () => {
		expect(shop(['500 g kukeseeni', '1 kg värskeid kukeseeni'], 2)).toEqual(['kukeseened: 3 kg']);
	});

	it('counts garlic in cloves', () => {
		expect(shop(['4 küüslauguküünt', '2 küünt küüslauku'])).toEqual(['küüslauk: 6 küünt']);
		expect(shop(['2 garlic cloves', '1 clove garlic'])).toEqual(['garlic: 3 clove']);
	});

	it('splits a list of known foods only', () => {
		expect(shop(['Soola ja musta pipart', '1 tl soola'])).toEqual([
			'sool: 1 tl + some',
			'must pipar: '
		]);
		expect(shop(['Punast ja kollast paprikat'])).toEqual(['Punast ja kollast paprikat: ']);
	});

	it('knows a food unpeeled, ground or written with a space', () => {
		expect(shop(['1 koorimata sibul', '1 tl jahvatatud musta pipart', '2 loorberi lehte'])).toEqual(
			['sibul: 1', 'must pipar: 1 tl', 'loorberileht: 2']
		);
		// A known form first: ground beef is not beef.
		expect(shop(['500 g ground beef'])[0]).toBe('ground beef: 500 g');
		// One the app doesn't know is one food without its size word.
		expect(shop(['1 suur seakoot', '1 seakoot'])).toEqual(['suur seakoot: 2']);
	});

	it('leaves out water, and does not mix different foods', () => {
		expect(shop(['1 l vett', '2 punast sibulat', '1 sibul', '1 dl hapukoort'])).toEqual([
			'punane sibul: 2',
			'sibul: 1',
			'hapukoor: 100 ml'
		]);
	});
});

describe('food names', () => {
	it('shows a known food in the app language, however it was written', () => {
		const [onion] = shoppingLines(parseIngredient('2 onions'));
		expect(foodName('et', onion)).toBe('sibul');
		expect(foodName('en', shoppingLines(parseIngredient('2 sibulat'))[0])).toBe('onion');
		// No English name, or not a food it knows: as written.
		expect(foodName('en', { key: 'kohvikoor', name: 'kohvikoor' })).toBe('kohvikoor');
		expect(foodName('en', { key: 'ube', name: 'Ube' })).toBe('Ube');
	});
});
