import { describe, expect, it } from 'vitest';
import { addDays, mondayOf, sevenDays } from './plan';

describe('week days', () => {
	it('finds the Monday, also from a Sunday and over New Year', () => {
		expect(mondayOf('2026-12-14')).toBe('2026-12-14');
		expect(mondayOf('2026-12-13')).toBe('2026-12-07');
		expect(mondayOf('2027-01-01')).toBe('2026-12-28');
	});

	it('steps over a clock change without losing a day', () => {
		expect(addDays('2026-03-28', 2)).toBe('2026-03-30');
		expect(sevenDays('2026-10-22').at(-1)).toBe('2026-10-28');
	});
});
