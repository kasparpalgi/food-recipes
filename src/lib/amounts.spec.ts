import { describe, expect, it } from 'vitest';
import { scaleAmount, sumAmounts } from './amounts';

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
	});
});

describe('sumAmounts', () => {
	it('sums the same unit, in any spelling or size', () => {
		expect(sumAmounts(['1', '2 tk'])).toBe('3');
		expect(sumAmounts(['500 g', '1 kg'])).toBe('1,5 kg');
		expect(sumAmounts(['2 dl', '250 ml'])).toBe('450 ml');
		expect(sumAmounts(['¼ tsp', '¼ tl'])).toBe('0,5 tl');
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
