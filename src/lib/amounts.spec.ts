import { describe, expect, it } from 'vitest';
import { factorFor, scaleAmount, scaleNote, sumAmounts } from './amounts';

describe('scaleAmount', () => {
	it('leaves the text alone at 1×', () => {
		expect(scaleAmount('2–3', 1)).toBe('2–3');
	});

	it('scales whole numbers, ranges, decimals and fractions', () => {
		expect(scaleAmount('500', 2)).toBe('1000');
		expect(scaleAmount('2–3', 2)).toBe('4–6');
		expect(scaleAmount('0,5', 3)).toBe('1,5');
		expect(scaleAmount('½', 2)).toBe('1');
		expect(scaleAmount('1¼', 2)).toBe('2,5');
		expect(scaleAmount('1/2', 0.5)).toBe('0,3');
		expect(scaleAmount('1 1/2', 2)).toBe('3');
		expect(scaleAmount('¼', 0.1)).toBe('0,03');
	});
});

it('scales a note only when it is an amount', () => {
	expect(scaleNote('142 g', 0.5)).toBe('71 g');
	expect(scaleNote('60ml', 2)).toBe('120ml');
	expect(scaleNote('cut into 2 cm pieces', 2)).toBe('cut into 2 cm pieces');
	expect(scaleNote('1', 2)).toBe('1');
});

describe('sumAmounts', () => {
	it('sums the same unit, in any spelling or size', () => {
		expect(sumAmounts(['1', '2 tk'])).toBe('3');
		expect(sumAmounts(['500 g', '1 kg'])).toBe('1,5 kg');
		expect(sumAmounts(['2 dl', '250 ml'])).toBe('450 ml');
		expect(sumAmounts(['1.5 liters', '140 gms', '60 g'])).toBe('1,5 l + 200 g');
		expect(sumAmounts(['¼ tsp', '¼ tl'])).toBe('0,5 tl');
		expect(sumAmounts(['1 teaspoon', '1 tl', '2 EL', '1 tablespoon'])).toBe('2 tl + 3 sl');
	});

	it('sums ranges end by end', () => {
		expect(sumAmounts(['2–3', '1'])).toBe('3–4');
		expect(sumAmounts(['800–900 g', '200 g'])).toBe('1–1,1 kg');
	});

	it('keeps units that do not add up, and "some"', () => {
		expect(sumAmounts(['2 sl', '50 g'])).toBe('2 sl + 50 g');
		expect(sumAmounts(['', '2'])).toBe('2 + some');
		expect(sumAmounts(['', ''])).toBe('');
	});

	it('scales before rounding', () => {
		expect(sumAmounts(['¼ tl'], 3)).toBe('0,75 tl');
		expect(sumAmounts(['6000 g'], 2)).toBe('12 kg');
	});

	it('reads back what it wrote', () => {
		expect(sumAmounts(['1,5 kg + 2–3 + some', '500 g', '1'])).toBe('2 kg + 3–4 + some');
		expect(sumAmounts(['12000 kg', '1 kg'])).toBe('12001 kg');
	});
});

describe('factorFor', () => {
	it('is what I have by what the recipe takes, in its unit or another size of it', () => {
		expect(factorFor('400', '500 g', 'g')).toBe(0.8);
		expect(factorFor('400g', '500 g', 'g')).toBe(0.8);
		expect(factorFor('0,4 kg', '500 g', 'g')).toBe(0.8);
		expect(factorFor('3', '2', '')).toBe(1.5);
		expect(factorFor('5', '2–3 dl', 'dl')).toBe(2);
	});

	it('is null when that does not say', () => {
		expect(factorFor('palju', '500 g', 'g')).toBeNull();
		expect(factorFor('0', '500 g', 'g')).toBeNull();
		expect(factorFor('2 dl', '500 g', 'g')).toBeNull();
		expect(factorFor('2', '', '')).toBeNull();
	});
});
