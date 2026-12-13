// Runs the real Worker on a fresh local D1 with the migrations applied.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdirSync } from 'node:fs';
import { createTestHarness, experimental_readRawConfig } from 'wrangler';

mkdirSync('build', { recursive: true }); // wrangler.jsonc serves assets from it
// No AI binding: it has no local version, so it would need a Cloudflare login.
const { rawConfig } = experimental_readRawConfig({ config: './wrangler.jsonc' });
const server = createTestHarness({ workers: [{ config: { ...rawConfig, ai: undefined } }] });

async function call(path: string, token: string | null, method = 'GET', body?: unknown) {
	const headers: Record<string, string> = { 'Content-Type': 'application/json' };
	if (token) headers.Authorization = `Bearer ${token}`;
	const res = await server.fetch(`http://localhost${path}`, {
		method,
		headers,
		body: body === undefined ? undefined : JSON.stringify(body)
	});
	const text = await res.text();
	return { status: res.status, body: text ? (JSON.parse(text) as Record<string, unknown>) : null };
}

const signUp = async (email: string) =>
	(await call('/api/auth/signup', null, 'POST', { email, password: 'long-enough-1' })).body!
		.token as string;

const recipe = {
	title: 'Kukeseenekaste',
	servings: 4,
	prep_min: 10,
	cook_min: 15,
	steps: 'Haki seened.\nPrae.',
	ingredients: ['500 g kukeseeni', '200–400 ml koort (35%)'],
	tags: ['Kaste', 'season'],
	source_url: 'https://example.com/kaste'
};

let mine: string, theirs: string, id: number;

beforeAll(async () => {
	await server.listen();
	await server.getWorker().applyD1Migrations('DB');
	mine = await signUp('me@example.com');
	theirs = await signUp('other@example.com');
	id = (await call('/api/recipes', mine, 'POST', recipe)).body!.id as number;
}, 60_000);
afterAll(() => server.close());

describe('recipes API', () => {
	it('creates and reads back a recipe with parsed ingredients and tags', async () => {
		const { status, body } = await call(`/api/recipes/${id}`, mine);
		expect(status).toBe(200);
		expect(body).toMatchObject({ title: 'Kukeseenekaste', servings: 4, tags: ['kaste', 'season'] });
		expect(body!.ingredients).toEqual([
			{ amount: '500', unit: 'g', food: 'kukeseeni', note: '' },
			{ amount: '200–400', unit: 'ml', food: 'koort', note: '35%' }
		]);
		expect(body).not.toHaveProperty('user_id');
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

	it("answers 404 to another account's get, update and delete", async () => {
		expect((await call(`/api/recipes/${id}`, theirs)).status).toBe(404);
		expect((await call(`/api/recipes/${id}`, theirs, 'PUT', recipe)).status).toBe(404);
		expect((await call(`/api/recipes/${id}`, theirs, 'DELETE')).status).toBe(404);
		const { body } = await call(`/api/recipes/${id}`, mine);
		expect(body).toMatchObject({ title: 'Kaste' });
		expect(body!.ingredients).toHaveLength(1);
	});

	it('needs a login', async () => {
		expect((await call('/api/recipes', null)).status).toBe(401);
		expect((await call('/api/recipes', 'nope')).status).toBe(401);
	});

	it('rejects bad input', async () => {
		const bad = async (extra: object) =>
			(await call('/api/recipes', mine, 'POST', { ...recipe, ...extra })).body!.error;
		expect(await bad({ title: ' ' })).toBe('Title is required');
		expect(await bad({ source_url: 'javascript:alert(1)' })).toMatch(/http/);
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
