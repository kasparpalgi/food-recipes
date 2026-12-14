// Runs the real Worker on a fresh local D1 with the migrations applied.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startApi, type Api } from './test-api';

let api: Api;
let mine: string;

/** stars[n] is from user n + 1: straight into the table, as only a home's own can rate. */
const add = async (title: string, image_url: string | null, stars: number[]) => {
	const r = await api.call('/api/recipes', mine, 'POST', { title, image_url });
	for (const [n, s] of stars.entries())
		await api.db
			.prepare('INSERT INTO ratings (user_id, recipe_id, stars) VALUES (?, ?, ?)')
			.bind(n + 1, r.body!.id, s)
			.run();
};

beforeAll(async () => {
	api = await startApi();
	mine = await api.signUp('me@example.com');
	await api.signUp('other@example.com');
}, 60_000);
afterAll(() => api.close());

describe('the login page photos', () => {
	it('are the web photos of recipes everyone gave 5 stars, without a login', async () => {
		await add('Paella', 'https://example.com/paella.jpg', [5]);
		await add('Pelmeenid', 'https://example.com/pelmeenid.jpg', [5, 4]);
		await add('Supp', 'https://example.com/supp.jpg', [4]);
		await add('Kaste', null, [5]);
		await add('Unrated', 'https://example.com/unrated.jpg', []);
		const res = await api.call('/api/showcase', null);
		expect(res.status).toBe(200);
		expect(res.body).toEqual({ pictures: ['https://example.com/paella.jpg'] });
	});
});
