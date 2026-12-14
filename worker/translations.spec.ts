import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import { startApi, type Api } from './test-api';
import { langOf } from './translate';

let api: Api;
let kimi: Server;
let token: string;
/** The texts Kimi was asked to translate, one list per call. */
let asked: Record<string, string>[] = [];

// Stands in for Kimi: "translates" by putting EN: in front.
beforeAll(async () => {
	kimi = createServer((req, res) => {
		let body = '';
		req.on('data', (chunk) => (body += chunk));
		req.on('end', () => {
			const { messages } = JSON.parse(body) as { messages: { content: string }[] };
			const texts = JSON.parse(messages[1].content) as Record<string, string>;
			asked.push(texts);
			const out = Object.fromEntries(Object.entries(texts).map(([k, v]) => [k, `EN: ${v}`]));
			res.end(JSON.stringify({ choices: [{ message: { content: JSON.stringify(out) } }] }));
		});
	});
	await new Promise<void>((ready) => kimi.listen(0, '127.0.0.1', ready));
	const KIMI_URL = `http://127.0.0.1:${(kimi.address() as AddressInfo).port}`;
	api = await startApi({ KIMI_URL, KIMI_API_KEY: 'test' });
	token = await api.signUp('translate@example.com');
});
afterAll(async () => {
	kimi.close();
	await api.close();
});
beforeEach(() => (asked = []));

const soup = {
	title: 'Kukeseenesupp',
	description: 'Lihtne ja rikkalik supp.',
	steps: 'Haki sibul ja hauta klaasjaks.\nLisa kukeseened ja vesi.',
	notes: '',
	ingredients: ['150–200 g kukeseeni', '2 dl kohvikoort (või vahukoort)'],
	tags: []
};
const en = { lang: 'en' };

it('tells the two languages apart', () => {
	expect(langOf('Lisa sibul ja hauta, kuni on pehme.')).toBe('et');
	expect(langOf('Add the onion and cook until soft.')).toBe('en');
	expect(langOf('Bigos')).toBeNull();
});

it('translates once, keeps it, and copies amounts and units', async () => {
	const { id } = (await api.call('/api/recipes', token, 'POST', soup)).body as { id: number };
	const path = `/api/recipes/${id}`;
	expect((await api.call(path, token, 'GET', undefined, en)).body).not.toHaveProperty(
		'translation'
	);

	const made = (await api.call(`${path}/translation`, token, 'GET', undefined, en)).body!;
	expect(made.title).toBe('EN: Kukeseenesupp');
	expect(made.ingredients).toEqual([
		{ food: 'EN: kukeseeni', note: '' },
		{ food: 'EN: kohvikoort', note: 'EN: või vahukoort' }
	]);
	expect(made.steps).toBe('EN: Haki sibul ja hauta klaasjaks.\nEN: Lisa kukeseened ja vesi.');
	expect(Object.values(asked[0])).not.toContain('');
	expect(JSON.stringify(asked)).not.toMatch(/150|dl/);

	// Opened again: it comes with the recipe, and the AI is not asked.
	const again = (await api.call(path, token, 'GET', undefined, en)).body!;
	expect(again.translation).toEqual(made);
	expect((await api.call(`${path}/translation`, token, 'GET', undefined, en)).body).toEqual(made);
	expect(asked).toHaveLength(1);

	// Changing the recipe drops it.
	await api.call(path, token, 'PUT', { ...soup, title: 'Seenesupp' });
	expect((await api.call(path, token, 'GET', undefined, en)).body).not.toHaveProperty(
		'translation'
	);
});

it('needs no AI for a recipe in the language already', async () => {
	const { id } = (await api.call('/api/recipes', token, 'POST', soup)).body as { id: number };
	const res = await api.call(`/api/recipes/${id}/translation`, token);
	expect(res).toEqual({ status: 200, body: null });
	expect((await api.call(`/api/recipes/${id}`, token)).body!.translation).toBeNull();
	expect(asked).toHaveLength(0);
});

it('shows a kept translation of the title and category in the list and chips', async () => {
	const { id } = (await api.call('/api/recipes', token, 'POST', { ...soup, category: 'Supid' }))
		.body as { id: number };
	await api.call(`/api/recipes/${id}/translation`, token, 'GET', undefined, en);

	const list = (await api.call('/api/recipes', token, 'GET', undefined, en)).body as unknown as {
		id: number;
		title: string;
		category: string;
		category_name: string;
	}[];
	const row = list.find((r) => r.id === id)!;
	expect(row.title).toBe('EN: Kukeseenesupp');
	expect(row.category).toBe('Supid');
	expect(row.category_name).toBe('EN: Supid');

	const categories = (await api.call('/api/categories', token, 'GET', undefined, en))
		.body as unknown as { name: string; label: string }[];
	expect(categories).toContainEqual({ name: 'Supid', label: 'EN: Supid' });

	// Without the app's language, the original shows, and nothing is translated by listing alone.
	const untranslated = (await api.call('/api/recipes', token)).body as unknown as {
		id: number;
		title: string;
	}[];
	expect(untranslated.find((r) => r.id === id)!.title).toBe('Kukeseenesupp');
});

it('answers 404 for a recipe I cannot see', async () => {
	const { id } = (await api.call('/api/recipes', token, 'POST', soup)).body as { id: number };
	const other = await api.signUp('other@example.com');
	expect((await api.call(`/api/recipes/${id}/translation`, other)).status).toBe(404);
});
