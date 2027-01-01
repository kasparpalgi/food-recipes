// What to cook: API calls. The AI picks among the home's recipes and, if asked, from web pages.
// Ideas: new dishes the home has no recipe for.
import { api } from './api';

export type Mine = {
	id: number;
	title: string;
	minutes: number | null;
	/** Pantry foods it uses up. */
	uses: string[];
	missing: string[];
	why: string;
};
export type Found = {
	url: string;
	image: string | null;
	title: string;
	why: string;
	missing: string[];
};
export type Suggestions = { mine: Mine[]; web: Found[] };

type Taste = { taste: string };
export const getTaste = () => api<Taste>('/api/suggest');
export const saveTaste = (taste: string) =>
	api<Taste>('/api/suggest', { method: 'PUT', body: JSON.stringify({ taste }) });

/** use: ids of the pantry foods to use up. web: also look for new recipes online. */
export const suggest = (note: string, use: number[], web: boolean) =>
	api<Suggestions>('/api/suggest', { method: 'POST', body: JSON.stringify({ note, use, web }) });

export type Idea = { title: string; minutes: number | null; why: string };
/** pantry: dishes that use what is at home. wish: my own prompt for this time. */
export const ideas = (pantry: boolean, wish: string) =>
	api<Idea[]>('/api/ideas', { method: 'POST', body: JSON.stringify({ pantry, wish }) });
