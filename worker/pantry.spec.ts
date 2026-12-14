// The pantry, and what it keeps off the shopping list.
import { afterAll, beforeAll, expect, it } from 'vitest';
import { startApi, type Api } from './test-api';

let api: Api;
let mine: string, theirs: string;
type Item = { id: number; name: string; amount: string; always: boolean; expires: string | null };

const pantry = async (path = '', method = 'GET', body?: object, who = mine) => {
	const r = await api.call(`/api/pantry${path}`, who, method, body);
	return { status: r.status, list: r.body as unknown as Item[] };
};

beforeAll(async () => {
	api = await startApi();
	mine = await api.signUp('me@example.com');
	theirs = await api.signUp('other@example.com');
}, 60_000);
afterAll(() => api.close());

it('lists what I have, soonest to expire first', async () => {
	await pantry('', 'POST', { text: 'soola ja pipart', always: true });
	await pantry('', 'POST', { text: '2 sibulat', expires: '2026-12-30' });
	const { list } = await pantry('', 'POST', { text: '500 ml koort', expires: '2026-12-15' });
	expect(list.map(({ name, amount, always, expires }) => [name, amount, always, expires])).toEqual([
		['koor', '500 ml', false, '2026-12-15'],
		['sibul', '2', false, '2026-12-30'],
		['must pipar', '', true, null],
		['sool', '', true, null]
	]);
});

it('takes the same food again as a new pack, in either language', async () => {
	const { list } = await pantry('', 'POST', { text: '200 ml cream', expires: '2027-01-02' });
	expect(list).toHaveLength(4);
	expect(list.find((i) => i.name === 'koor')).toMatchObject({
		amount: '200 ml',
		expires: '2027-01-02'
	});
});

it('changes and drops a food', async () => {
	const [onion] = (await pantry()).list;
	const changed = await pantry(`/${onion.id}`, 'PUT', { always: true, expires: null });
	expect(changed.list.find((i) => i.id === onion.id)).toMatchObject({
		always: true,
		expires: null
	});
	expect((await pantry(`/${onion.id}`, 'DELETE')).list).toHaveLength(3);
});

it('keeps what I always have off the shopping list, unless I type it myself', async () => {
	const ingredients = ['1 tl soola', '200 ml koort', '3 kartulit'];
	const { body } = await api.call('/api/recipes', mine, 'POST', { title: 'Supp', ingredients });
	const shop = async (what: object) =>
		(await api.call('/api/shopping', mine, 'POST', what)).body as unknown as Item[];
	// Cream is at home too, but maybe not enough of it: only "always" counts.
	expect((await shop({ recipe: body!.id })).map((i) => i.name)).toEqual(['koor', 'kartulid']);
	expect((await shop({ text: 'sool' })).map((i) => i.name)).toContain('sool');
});

it('knows what I always have, however the recipe or I wrote it', async () => {
	await pantry('', 'POST', { text: 'sibul', always: true });
	// Saved before the app knew "loorberi leht" is "loorberileht".
	const { results } = await api.db.prepare('SELECT home_id FROM pantry LIMIT 1').all();
	await api.db
		.prepare(
			`INSERT INTO pantry (home_id, key, name, always) VALUES (?, 'loorberi leht', 'loorberi leht', 1)`
		)
		.bind(results[0].home_id)
		.run();
	const ingredients = [
		'1 suur seakoot',
		'1 koorimata sibul',
		'10 tera musta pipart',
		'2–3 loorberilehte',
		'soola'
	];
	const { body } = await api.call('/api/recipes', mine, 'POST', { title: 'Sült', ingredients });
	const list = (await api.call('/api/shopping', mine, 'POST', { recipe: body!.id }))
		.body as unknown as Item[];
	// koor, kartulid and sool are on the list from above.
	expect(list.map((i) => i.name)).toEqual(['koor', 'kartulid', 'sool', 'suur seakoot']);
});

it('rejects bad input and other accounts', async () => {
	for (const bad of [{}, { text: ' ' }, { text: 'sool', expires: '2026-02-30' }])
		expect((await pantry('', 'POST', bad)).status).toBe(400);
	const [item] = (await pantry()).list;
	expect((await pantry('', 'GET', undefined, theirs)).list).toEqual([]);
	expect((await pantry(`/${item.id}`, 'PUT', { always: false }, theirs)).status).toBe(404);
	await pantry(`/${item.id}`, 'DELETE', undefined, theirs);
	expect((await pantry()).list).toContainEqual(item);
	expect((await api.call('/api/pantry', null)).status).toBe(401);
});
