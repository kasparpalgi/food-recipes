import { expect, it } from 'vitest';
import { costOf } from './cost';

const price = (cents: number | null, per: string) => ({ key: 'x', shop: 'Lidl', cents, per });

it('counts an amount from a price in the same kind of unit', () => {
	expect(costOf('500 g', price(300, '1 kg'))).toBe(150);
	expect(costOf('2 dl', price(200, '1 l'))).toBe(40);
	expect(costOf('3', price(250, '10 tk'))).toBe(75);
	expect(costOf('2–3', price(100, '1'))).toBe(250);
	expect(costOf('2 sl', price(1000, '1 l'))).toBe(30);
});

it('does not guess', () => {
	expect(costOf('2', price(120, '1 kg'))).toBeNull();
	expect(costOf('2 + 50 g', price(120, '1 kg'))).toBeNull();
	expect(costOf('2 + some', price(120, '1'))).toBeNull();
	expect(costOf('', price(120, '1 kg'))).toBeNull();
	expect(costOf('1 kg', price(null, ''))).toBeNull();
	expect(costOf('1 kg', undefined)).toBeNull();
});
