// Where each food is bought and for how much: the open home's, by the food's key.
import { api } from './api';
import type { Price } from './cost';
import { lang } from './lang.svelte';

export type Prices = Map<string, Price>;
const byKey = (list: Price[]): Prices => new Map(list.map((p) => [p.key, p]));

export const getPrices = async () => byKey(await api<Price[]>('/api/prices'));
/** Without a shop and cents the food's price is forgotten. Answers with all of them. */
export const setPrice = async (p: Price) =>
	byKey(await api<Price[]>('/api/prices', { method: 'PUT', body: JSON.stringify(p) }));

export const euros = (cents: number) =>
	(cents / 100).toLocaleString(lang.locale, { style: 'currency', currency: 'EUR' });
