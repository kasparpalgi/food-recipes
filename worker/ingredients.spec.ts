import { describe, expect, it } from 'vitest';
import { parseIngredient } from './ingredients';

const p = (line: string) => Object.values(parseIngredient(line));

describe('parseIngredient', () => {
	it('splits amount, unit, food and note', () => {
		expect(p('500 g värskeid kukeseeni')).toEqual(['500', 'g', 'värskeid kukeseeni', '']);
		expect(p('2–3 sl jahu (nisu)')).toEqual(['2–3', 'sl', 'jahu', 'nisu']);
		expect(p('1 kg sauerkraut')).toEqual(['1', 'kg', 'sauerkraut', '']);
	});

	it('reads ranges, decimals, fractions and units stuck to the number', () => {
		expect(p('1-1,5 dl suhkrut')).toEqual(['1–1,5', 'dl', 'suhkrut', '']);
		expect(p('½ tl köömneid')).toEqual(['½', 'tl', 'köömneid', '']);
		expect(p('1¼ tsp yeast')).toEqual(['1¼', 'tsp', 'yeast', '']);
		expect(p('130g tomato paste')).toEqual(['130', 'g', 'tomato paste', '']);
	});

	it('reads US recipes: mixed numbers, spelled-out units, hidden spaces', () => {
		expect(p('1 1/2 - 2 lb. russet potatoes')).toEqual(['1 1/2–2', 'lb', 'russet potatoes', '']);
		expect(p('1 pound\u200b ground beef')).toEqual(['1', 'pound', 'ground beef', '']);
		expect(p('2 tablespoons olive oil')).toEqual(['2', 'tablespoons', 'olive oil', '']);
	});

	it('leaves a word that is not a unit in the food', () => {
		expect(p('2 sibulat')).toEqual(['2', '', 'sibulat', '']);
		expect(p('1 liiter vett')).toEqual(['1', 'liiter', 'vett', '']);
	});

	it('handles lines with no amount', () => {
		expect(p('Soola ja pipart')).toEqual(['', '', 'Soola ja pipart', '']);
		expect(p('Tilli (värske)')).toEqual(['', '', 'Tilli', 'värske']);
	});

	it('does not take a unit without an amount, nor a lone unit as the food', () => {
		expect(p('g-string')).toEqual(['', '', 'g-string', '']);
		expect(p('3 tk')).toEqual(['3', '', 'tk', '']);
	});
});
