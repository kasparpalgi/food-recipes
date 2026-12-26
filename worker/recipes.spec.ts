// Runs the real Worker on a fresh local D1 with the migrations applied.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startApi, type Api } from './test-api';

let api: Api;
const call: Api['call'] = (...args) => api.call(...args);

const recipe = {
	title: 'Kukeseenekaste',
	servings: 4,
	prep_min: 10,
	cook_min: 15,
	steps: 'Haki seened.\nPrae.',
	ingredients: ['500 g kukeseeni', '200–400 ml koort (35%)'],
	tags: ['Kaste', 'season'],
	category: 'Kukeseened',
	// Private: a public one anyone sees (visibility.spec.ts).
	visibility: 'me',
	links: [
		{ url: 'https://example.com/kaste', comment: 'Siit sain idee' },
		{ url: 'https://example.com/video', comment: '' }
	]
};

let mine: string, theirs: string, id: number;

beforeAll(async () => {
	api = await startApi();
	mine = await api.signUp('me@example.com');
	theirs = await api.signUp('other@example.com');
	id = (await call('/api/recipes', mine, 'POST', recipe)).body!.id as number;
}, 60_000);
afterAll(() => api.close());

describe('recipes API', () => {
	it('creates and reads back a recipe with parsed ingredients and tags', async () => {
		const { status, body } = await call(`/api/recipes/${id}`, mine);
		expect(status).toBe(200);
		expect(body).toMatchObject({ title: 'Kukeseenekaste', servings: 4, tags: ['kaste', 'season'] });
		expect(body!.ingredients).toMatchObject([
			{ amount: '500', unit: 'g', food: 'kukeseeni', note: '' },
			{ amount: '200–400', unit: 'ml', food: 'koort', note: '35%' }
		]);
		expect(body).not.toHaveProperty('user_id');
	});

	it('keeps any number of links, in order, with their comments', async () => {
		expect((await call(`/api/recipes/${id}`, mine)).body).toMatchObject({ links: recipe.links });
		const links = [recipe.links[1], { url: ' ', comment: 'no address' }];
		await call(`/api/recipes/${id}`, mine, 'PUT', { ...recipe, links });
		expect((await call(`/api/recipes/${id}`, mine)).body).toMatchObject({
			links: [recipe.links[1]]
		});
	});

	it('lists and filters by category', async () => {
		expect((await call('/api/categories', mine)).body).toEqual([
			{ name: 'Kukeseened', label: 'Kukeseened' }
		]);
		expect((await call('/api/categories', theirs)).body).toEqual([]);
		expect((await call('/api/recipes?category=kukeseened', mine)).body).toHaveLength(1);
		expect((await call('/api/recipes?category=Supid', mine)).body).toEqual([]);
	});

	it('updates ingredients and tags', async () => {
		const edit = { ...recipe, title: 'Kaste', ingredients: ['1 sibul'], tags: ['easy'] };
		expect((await call(`/api/recipes/${id}`, mine, 'PUT', edit)).status).toBe(200);
		const { body } = await call(`/api/recipes/${id}`, mine);
		expect(body).toMatchObject({ title: 'Kaste', tags: ['easy'] });
		expect(body!.ingredients).toHaveLength(1);
	});

	it('lists only my recipes', async () => {
		expect((await call('/api/recipes', mine)).body).toHaveLength(1);
		expect((await call('/api/recipes', theirs)).body).toEqual([]);
	});

	it('answers 404 to another account reading, updating or deleting a private one', async () => {
		expect((await call(`/api/recipes/${id}`, theirs)).status).toBe(404);
		expect((await call(`/api/recipes/${id}`, theirs, 'PUT', recipe)).status).toBe(404);
		expect((await call(`/api/recipes/${id}`, theirs, 'DELETE')).status).toBe(404);
		const { body } = await call(`/api/recipes/${id}`, mine);
		expect(body).toMatchObject({ title: 'Kaste' });
		expect(body!.ingredients).toHaveLength(1);
	});

	it('needs a login to change anything, and lists only public ones without one', async () => {
		expect((await call('/api/recipes', null, 'POST', recipe)).status).toBe(401);
		expect((await call(`/api/recipes/${id}/rating`, null, 'PUT', { stars: 1 })).status).toBe(401);
		expect((await call('/api/recipes', 'nope')).body).toEqual([]);
	});

	it('rejects bad input', async () => {
		const bad = async (extra: object) =>
			(await call('/api/recipes', mine, 'POST', { ...recipe, ...extra })).body!.error;
		expect(await bad({ title: ' ' })).toBe('Title is required');
		expect(await bad({ links: [{ url: 'javascript:alert(1)' }] })).toMatch(/http/);
		expect(await bad({ servings: 2.5 })).toMatch(/whole number/);
		expect(await bad({ ingredients: 'flour' })).toMatch(/list/);
	});

	it('rates a recipe and shows the stars in the list straight away', async () => {
		expect((await call(`/api/recipes/${id}/rating`, mine, 'PUT', { stars: 4 })).body).toEqual({
			stars: 4,
			cooked: []
		});
		expect((await call('/api/recipes?stars=4', mine)).body).toMatchObject([{ id, stars: 4 }]);
		expect((await call('/api/recipes?stars=5', mine)).body).toEqual([]);
		expect((await call(`/api/recipes/${id}/rating`, mine, 'PUT', { stars: 6 })).status).toBe(400);
		await call(`/api/recipes/${id}/rating`, mine, 'PUT', { stars: null });
		expect((await call(`/api/recipes/${id}`, mine)).body).toMatchObject({ stars: null });
	});

	it('marks a recipe made, on a day, and removes a day', async () => {
		const made = (on: unknown) => call(`/api/recipes/${id}/cooked`, mine, 'POST', { on });
		expect((await made('2026-01-05')).status).toBe(201);
		expect((await made('2026-02-30')).status).toBe(400);
		expect((await made('2999-01-01')).status).toBe(400);
		expect((await made('2026-03-01')).body).toEqual({
			stars: null,
			cooked: ['2026-03-01', '2026-01-05']
		});
		expect((await call('/api/recipes', mine)).body).toMatchObject([{ last_cooked: '2026-03-01' }]);
		await call(`/api/recipes/${id}/cooked/2026-03-01`, mine, 'DELETE');
		expect((await call(`/api/recipes/${id}`, mine)).body).toMatchObject({ cooked: ['2026-01-05'] });
	});

	it("can't rate or mark another account's recipe", async () => {
		const rate = await call(`/api/recipes/${id}/rating`, theirs, 'PUT', { stars: 1 });
		expect(rate.status).toBe(404);
		const made = await call(`/api/recipes/${id}/cooked`, theirs, 'POST', { on: '2026-01-01' });
		expect(made.status).toBe(404);
		const drop = await call(`/api/recipes/${id}/cooked/2026-01-05`, theirs, 'DELETE');
		expect(drop.status).toBe(404);
		expect((await call(`/api/recipes/${id}`, mine)).body).toMatchObject({ cooked: ['2026-01-05'] });
	});

	it('lists my tags for the filter chips', async () => {
		expect((await call('/api/tags', mine)).body).toEqual(['easy']);
		expect((await call('/api/tags', theirs)).body).toEqual([]);
	});

	it('lists the flags in the titles I see', async () => {
		const add = await call('/api/recipes', mine, 'POST', {
			title: 'Hatšapuri 🇬🇪',
			visibility: 'me'
		});
		expect((await call('/api/flags', mine)).body).toEqual(['ge']);
		expect((await call('/api/recipes?flag=ge', mine)).body).toHaveLength(1);
		expect((await call('/api/flags', theirs)).body).toEqual([]);
		await call(`/api/recipes/${add.body!.id as number}`, mine, 'DELETE');
	});

	it('imports only for a logged-in user, and only web links', async () => {
		const url = 'https://example.com/';
		expect((await call('/api/import', null, 'POST', { url })).status).toBe(401);
		for (const bad of ['', 'kaste', 'file:///etc/passwd', 'javascript:alert(1)'])
			expect((await call('/api/import', mine, 'POST', { url: bad })).status).toBe(400);
	});

	it('deletes my recipe with its ingredients', async () => {
		expect((await call(`/api/recipes/${id}`, mine, 'DELETE')).status).toBe(204);
		expect((await call(`/api/recipes/${id}`, mine)).status).toBe(404);
	});
});
