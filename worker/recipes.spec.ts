// Runs the real Worker on a fresh local D1 with the migrations applied.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdirSync } from 'node:fs';
import { createTestHarness } from 'wrangler';

mkdirSync('build', { recursive: true }); // wrangler.jsonc serves assets from it
const server = createTestHarness({ workers: [{ configPath: './wrangler.jsonc' }] });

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

	it('deletes my recipe with its ingredients', async () => {
		expect((await call(`/api/recipes/${id}`, mine, 'DELETE')).status).toBe(204);
		expect((await call(`/api/recipes/${id}`, mine)).status).toBe(404);
	});
});
