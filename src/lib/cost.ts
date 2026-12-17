// What an amount of a food costs, from its price. Shared by the app and the Worker.
import { addUp } from './amounts';

/** product: the exact one bought, "Athens" for mozzarella; '' or missing when any will do.
 *  cents null: only the shop is known. per: what the cents buy, "1 kg" or "10". at: when it was
 *  set, as D1 writes it in UTC: "2026-12-16 18:30:00". */
export type Price = {
	key: string;
	product?: string;
	shop: string;
	cents: number | null;
	per: string;
	at?: string | null;
};

/** Spoons in ml, as oil and sauces are sold by the litre. */
const SPOONS: Record<string, number> = { sl: 15, tl: 5 };

/** One amount as [unit, how many], the middle of a range; null when it is not one clear amount. */
export function measure(amount: string): [string, number] | null {
	const { sums, some } = addUp([amount]);
	const [only, ...more] = sums;
	if (!only || more.length || some) return null;
	const [unit, [lo, hi]] = only;
	const n = (lo + hi) / 2;
	return n > 0 ? [unit, n] : null;
}

/** In cents, not rounded; null when the price is not known or is for another kind of unit. */
export function costOf(amount: string, price: Price | undefined): number | null {
	const need = measure(amount);
	const pack = price && measure(price.per);
	if (!need || !pack || price.cents === null) return null;
	if (need[0] !== pack[0] && pack[0] === 'ml' && SPOONS[need[0]])
		return (need[1] * SPOONS[need[0]] * price.cents) / pack[1];
	return need[0] === pack[0] ? (need[1] * price.cents) / pack[1] : null;
}
