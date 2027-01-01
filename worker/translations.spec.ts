import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import { startApi, type Api } from './test-api';
import { translateRecipe } from './translate';

let api: Api;
let kimi: Server;
let token: string;
let site: string;
/** The texts Kimi was asked to translate, one list per call. */
let asked: Record<string, unknown>[] = [];

type Words = { unit: string; food: string; note: string };
const fake = (v: string | Words) =>
	typeof v === 'string'
		? `EN: ${v}`
		: { unit: v.unit, food: `EN: ${v.food}`, note: v.note && `EN: ${v.note}` };

const page = {
	'@type': 'Recipe',
	name: 'Kartoffelsuppe',
	recipeIngredient: ['1 lb Kartoffeln', '2 cups / 500 ml Gemüsebrühe'],
	recipeInstructions: ['Die Kartoffeln schälen und mit der Brühe kochen, bis sie weich sind.']
};

// Stands in for Kimi: "translates" by putting EN: in front. And for a page to import.
beforeAll(async () => {
	kimi = createServer((req, res) => {
		if (req.method === 'GET') {
			res.setHeader('Content-Type', 'text/html');
			return res.end(`<script type="application/ld+json">${JSON.stringify(page)}</script>`);
		}
		let body = '';
		req.on('data', (chunk) => (body += chunk));
		req.on('end', () => {
			const { messages } = JSON.parse(body) as { messages: { content: string }[] };
			const texts = JSON.parse(messages[1].content) as Record<string, string | Words>;
			asked.push(texts);
			const out = Object.fromEntries(Object.entries(texts).map(([k, v]) => [k, fake(v)]));
			res.end(JSON.stringify({ choices: [{ message: { content: JSON.stringify(out) } }] }));
		});
	});
	await new Promise<void>((ready) => kimi.listen(0, '127.0.0.1', ready));
	site = `http://127.0.0.1:${(kimi.address() as AddressInfo).port}`;
	api = await startApi({ KIMI_URL: site, KIMI_API_KEY: 'test' });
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
	ingredients: ['150–200 g kukeseeni', '2 dl kohvikoort (või vahukoort)', '1 cup piima'],
	tags: []
};
const en = { lang: 'en' };

it('translates once, keeps it, and gives the amounts in metric', async () => {
	const { id } = (await api.call('/api/recipes', token, 'POST', soup)).body as { id: number };
	const path = `/api/recipes/${id}`;
	expect((await api.call(path, token, 'GET', undefined, en)).body).not.toHaveProperty(
		'translation'
	);

	const made = (await api.call(`${path}/translation`, token, 'GET', undefined, en)).body!;
	expect(made.title).toBe('EN: Kukeseenesupp');
	expect(made.ingredients).toEqual([
		{ amount: '150–200', unit: 'g', food: 'EN: kukeseeni', note: '' },
		{ amount: '2', unit: 'dl', food: 'EN: kohvikoort', note: 'EN: või vahukoort' },
		{ amount: '240', unit: 'ml', food: 'EN: piima', note: '' }
	]);
	expect(made.steps).toBe('EN: Haki sibul ja hauta klaasjaks.\nEN: Lisa kukeseened ja vesi.');
	expect(Object.values(asked[0])).not.toContain('');
	// The cup is 240 ml before the AI sees it; it gets the app's names for the foods it knows.
	expect(asked[0].i2).toEqual({ amount: '240', unit: 'ml', food: 'piima', note: '' });
	expect(asked[0].food_names).toEqual({ kukeseeni: 'chanterelles', piima: 'milk' });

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

it('splits a line saved with its unit in the food, and keeps its metric unit', async () => {
	const pork = { amount: '1', unit: '', food: 'pound sealiha hakkliha', note: '' };
	const r = { id: 1, title: 'Lihapallid', description: 'Lihtne ja hea.', category: '' };
	const made = await translateRecipe(
		// The AI tries another unit: the amount is the code's, so is the unit.
		() => Promise.resolve({ i0: { unit: 'kg', food: 'sealihahakkliha', note: '' } }),
		{ ...r, steps: '', notes: '', ingredients: [pork] },
		'et'
	);
	expect(made!.ingredients).toEqual([
		{ amount: '450', unit: 'g', food: 'sealihahakkliha', note: '' }
	]);
});

it('leaves a bare Estonian list as it is, and makes up no unit', async () => {
	const r = { id: 1, title: 'Lihapallid', description: '', category: '', notes: '' };
	const line = { amount: '', unit: '', food: 'pipart', note: '' };
	const answer = { t0: 'Lihapallid', i0: { unit: 'spl', food: 'must pipar', note: '2 tk' } };
	const make = (steps: string, food = line.food) =>
		translateRecipe(
			() => Promise.resolve(answer),
			{ ...r, steps, ingredients: [{ ...line, food }] },
			'et'
		);
	// Nothing changed: it is no translation.
	expect(await make('Sega kõik läbi ja prae.')).toBeNull();
	expect((await make('Mix and fry in a pan.', 'Pepper'))!.ingredients[0]).toMatchObject({
		unit: '',
		note: ''
	});
	expect((await make('Mix and fry in a pan.', 'Pinch of pepper'))!.ingredients[0].unit).toBe('spl');
});

it('translates spoons and pinches itself', async () => {
	const units = ['teaspoon', 'tbsp', 'pinch', 'EL', 'g', 'cloves'];
	const ingredients = units.map((unit) => ({ amount: '1', unit, food: 'salt', note: '' }));
	const r = { id: 1, title: 'Soup', description: '', category: '', steps: 'Cook.', notes: '' };
	const answers = units.map((_, n) => [`i${n}`, { unit: 'AI', food: 'sool', note: '' }]);
	const answer = Object.fromEntries(answers) as Record<string, unknown>;
	const unitsIn = async (to: 'et' | 'en') =>
		(await translateRecipe(
			() => Promise.resolve(answer),
			{ ...r, ingredients },
			to
		))!.ingredients.map((i) => i.unit);
	expect(await unitsIn('et')).toEqual(['tl', 'spl', 'näpuotsatäis', 'spl', 'g', 'AI']);
	expect(await unitsIn('en')).toEqual(['tsp', 'tbsp', 'pinch', 'tbsp', 'g', 'AI']);
});

it('translates an Estonian name in brackets beside an English description', async () => {
	const texts = { description: 'A stew with cabbage and pork for the winter.', notes: '' };
	const ingredients = [{ amount: '1', unit: 'kg', food: 'cabbage for the pot', note: '' }];
	const r = {
		id: 1,
		title: 'Bigos (kapsaroog)',
		category: '',
		steps: 'Cook until the pork is soft.'
	};
	let asked = '';
	const ai = (_: string, question: string) => {
		asked = question;
		return Promise.resolve({ t0: 'Bigos (cabbage stew)' });
	};
	const made = await translateRecipe(ai, { ...r, ...texts, ingredients }, 'en');
	expect(JSON.parse(asked)).toEqual({ t0: 'Bigos (kapsaroog)' });
	expect(made).toMatchObject({ title: 'Bigos (cabbage stew)', steps: r.steps, ...texts });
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
	const mine = { ...soup, visibility: 'me' };
	const { id } = (await api.call('/api/recipes', token, 'POST', mine)).body as { id: number };
	const other = await api.signUp('other@example.com');
	expect((await api.call(`/api/recipes/${id}/translation`, other)).status).toBe(404);
});

it('imports a page in metric, then has it in both languages for anyone', async () => {
	const { body: draft } = await api.call('/api/import', token, 'POST', { url: site });
	expect(draft).toMatchObject({
		by: 'page',
		metric: true,
		recipe: { ingredients: ['450 g Kartoffeln', '500 ml Gemüsebrühe'] }
	});
	const { id } = (await api.call('/api/recipes', token, 'POST', draft!.recipe)).body!;
	const path = `/api/recipes/${id as number}`;
	const get = async (who: string | null, lang = 'et') =>
		(await api.call(path, who, 'GET', undefined, { lang })).body!;
	expect((await get(token)).untranslated).toEqual(['et', 'en']);
	expect((await get(token, 'en')).untranslated).toEqual(['en', 'et']);
	// Nothing kept yet: a guest gets the original, and the AI is not asked.
	expect(await get(null)).not.toHaveProperty('translation');
	expect(asked).toHaveLength(0);

	// German has Estonian's letters, but it is neither of the two.
	for (const to of ['et', 'en']) await api.call(`${path}/translation?to=${to}`, token);
	expect(asked).toHaveLength(2);
	expect((await get(token)).untranslated).toEqual([]);
	for (const lang of ['et', 'en'])
		expect((await get(null, lang)).translation).toMatchObject({ title: 'EN: Kartoffelsuppe' });

	const sitemap = await (await api.download('/sitemap.xml')).text();
	expect(sitemap).toContain(`/recipes/${id as number}-en-kartoffelsuppe</loc>`);
	await api.call(`${path}/rating`, token, 'PUT', { stars: 5 });
	const daily = await api.call('/api/daily', null);
	expect(daily.body!.recipe).toMatchObject({ title: 'EN: Kartoffelsuppe' });
});

it('finds a recipe by its foods in the kept translation', async () => {
	const body = { title: 'Linsensuppe', ingredients: ['200 g Linsen'], steps: 'Kochen.' };
	const id = (await api.call('/api/recipes', token, 'POST', body)).body!.id as number;
	const find = async (q: string) =>
		((await api.call(`/api/recipes?q=${q}`, token)).body as unknown as { id: number }[]).map(
			(r) => r.id
		);
	expect(await find('EN:+linsen')).toEqual([]);
	await api.call(`/api/recipes/${id}/translation?to=et`, token);
	expect(await find('EN:+linsen')).toEqual([id]);
});
