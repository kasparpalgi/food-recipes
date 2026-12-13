import { describe, expect, it } from 'vitest';
import { formatIngredient, madeAgo, minutes, scaleAmount } from './recipes';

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

describe('formatIngredient', () => {
	it('joins the parts and puts the note in brackets', () => {
		expect(formatIngredient({ amount: '2', unit: 'sl', food: 'jahu', note: 'nisu' })).toBe(
			'2 sl jahu (nisu)'
		);
		expect(formatIngredient({ amount: '', unit: '', food: 'Soola', note: '' })).toBe('Soola');
	});
});

describe('minutes', () => {
	it('reads as hours and minutes', () => {
		expect(minutes(80)).toBe('1 h 20 min');
		expect(minutes(60)).toBe('1 h');
		expect(minutes(null)).toBe('');
	});
});

describe('madeAgo', () => {
	const now = new Date(2026, 11, 13, 21, 30);
	it("says when, in the cook's own days", () => {
		expect(madeAgo(null, now)).toBe('Never made');
		expect(madeAgo('2026-12-13', now)).toBe('Made today');
		expect(madeAgo('2026-12-12', now)).toBe('Made yesterday');
		expect(madeAgo('2026-11-13', now)).toBe('Made 30 days ago');
		expect(madeAgo('2026-06-13', now)).toBe('Made 6 months ago');
	});
});
