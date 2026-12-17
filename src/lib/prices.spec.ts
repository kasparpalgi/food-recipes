import { describe, expect, it } from 'vitest';
import type { Price } from './cost';
import { ago, priceFor } from './prices';

const price = (key: string, cents: number | null = 199): Price => ({
	key,
	shop: '',
	cents,
	per: '1 kg'
});
const prices = new Map(
	[price('tomat'), price('hakkliha', 599), price('sool'), price('kurk', null)].map((p) => [
		p.key,
		p
	])
);

describe('priceFor', () => {
	it('is the food’s own price, or that of the longest priced food in its name', () => {
		expect(priceFor(prices, 'tomat')?.key).toBe('tomat');
		expect(priceFor(prices, 'kirsstomat')?.key).toBe('tomat');
		expect(priceFor(prices, 'seaveisehakkliha')?.cents).toBe(599);
	});

	it('keeps the exact product for the food itself only', () => {
		const mozzarella = { ...price('mozzarella'), product: 'Athens' };
		const own = new Map([['mozzarella', mozzarella]]);
		expect(priceFor(own, 'mozzarella')?.product).toBe('Athens');
		expect(priceFor(own, 'pühvlimozzarella')).toMatchObject({ cents: 199, product: '' });
	});

	it('borrows no short name and no price without cents', () => {
		expect(priceFor(prices, 'soolakurk')).toBeUndefined();
		expect(priceFor(prices, 'kurgid')).toBeUndefined();
		expect(priceFor(null, 'tomat')).toBeUndefined();
	});
});

describe('ago', () => {
	const now = Date.parse('2026-12-16T12:00:00Z');
	it('says how long ago, short', () => {
		expect(ago('2026-12-16 08:00:00', now)).toBe('täna');
		expect(ago('2026-12-11 08:00:00', now)).toBe('5 p tagasi');
		expect(ago('2026-10-01 08:00:00', now)).toBe('2 k tagasi');
		expect(ago('2025-12-01 08:00:00', now)).toBe('1 a tagasi');
		expect(ago(null, now)).toBe('');
	});
});
