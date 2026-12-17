// Where each food is bought and for how much: the open home's, by the food's key.
import { api } from './api';
import type { Price } from './cost';
import { lang, t } from './lang.svelte';

export type Prices = Map<string, Price>;
const byKey = (list: Price[]): Prices => new Map(list.map((p) => [p.key, p]));

export const getPrices = async () => byKey(await api<Price[]>('/api/prices'));
/** Without a shop and cents the food's price is forgotten. Answers with all of them. */
export const setPrice = async (p: Price) =>
	byKey(await api<Price[]>('/api/prices', { method: 'PUT', body: JSON.stringify(p) }));

/** The food's own price, or else that of the longest priced food in its name: "tomat" prices
 *  "kirsstomat" too. Under 5 letters it is too often part of another word: "sool", "soolakurk".
 *  A borrowed price comes without its product: Athens is a mozzarella, not a buffalo mozzarella. */
export function priceFor(prices: Prices | null, key: string): Price | undefined {
	const own = prices?.get(key);
	if (own) return own;
	let best: Price | undefined;
	for (const p of prices?.values() ?? [])
		if (p.cents !== null && p.key.length >= 5 && key.includes(p.key))
			if (!best || p.key.length > best.key.length) best = p;
	return best && { ...best, product: '' };
}

/** How long ago a price was set, short: "täna", "5 p tagasi", "2 k tagasi", "1 a tagasi". */
export function ago(at: string | null | undefined, now = Date.now()): string {
	if (!at) return '';
	const days = Math.floor((now - Date.parse(`${at.replace(' ', 'T')}Z`)) / 86_400_000);
	if (Number.isNaN(days)) return '';
	if (days < 1) return t('today');
	if (days < 31) return t('{n} d ago', { n: days });
	if (days < 365) return t('{n} mo ago', { n: Math.floor(days / 30.4) });
	return t('{n} y ago', { n: Math.floor(days / 365) });
}

export const euros = (cents: number) =>
	(cents / 100).toLocaleString(lang.locale, { style: 'currency', currency: 'EUR' });
