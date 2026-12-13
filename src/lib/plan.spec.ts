import { describe, expect, it } from 'vitest';
import { addDays, daysUntil, mondayOf, sevenDays, weekday } from './plan';

describe('week days', () => {
	it('finds the Monday, also from a Sunday and over New Year', () => {
		expect(mondayOf('2026-12-14')).toBe('2026-12-14');
		expect(mondayOf('2026-12-13')).toBe('2026-12-07');
		expect(mondayOf('2027-01-01')).toBe('2026-12-28');
	});

	it('counts days to a date and names them in Estonian', () => {
		expect(daysUntil('2026-12-15', '2026-12-13')).toBe(2);
		expect(daysUntil('2026-12-12', '2026-12-13')).toBe(-1);
		expect(weekday('2026-12-14')).toBe('Esmaspäev');
	});

	it('steps over a clock change without losing a day', () => {
		expect(addDays('2026-03-28', 2)).toBe('2026-03-30');
		expect(sevenDays('2026-10-22').at(-1)).toBe('2026-10-28');
	});
});
