// What I have at home: API calls. Changes answer with the whole list, soonest to expire first.
import { api } from './api';
import { daysUntil } from './plan';

export type PantryItem = {
	id: number;
	/** key and name: see foodName(). */
	key: string;
	name: string;
	amount: string;
	/** Always at home: recipes don't put it on the shopping list. */
	always: boolean;
	/** YYYY-MM-DD */
	expires: string | null;
};
type Details = Pick<PantryItem, 'always' | 'expires'>;

const send = (path: string, method: string, body?: object) =>
	api<PantryItem[]>(`/api/pantry${path}`, { method, body: body && JSON.stringify(body) });

export const getPantry = () => api<PantryItem[]>('/api/pantry');
export const stockFood = (text: string, details: Details) => send('', 'POST', { text, ...details });
export const changeFood = (id: number, { always, expires }: Details) =>
	send(`/${id}`, 'PUT', { always, expires });
export const dropFood = (id: number) => send(`/${id}`, 'DELETE');

/** Days before the date that a food counts as "use soon". */
export const SOON = 5;
export const isSoon = (i: PantryItem, today: string) =>
	i.expires !== null && daysUntil(i.expires, today) <= SOON;
