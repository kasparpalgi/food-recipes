// Prices and shops of the home's foods.
import { afterAll, beforeAll, expect, it } from 'vitest';
import { startApi, type Api } from './test-api';

let api: Api;
let mine: string, theirs: string;
const put = (body: object, who: string | null = mine) => api.call('/api/prices', who, 'PUT', body);
/** Without the time it was set, which is checked once. */
const bare = (list: unknown) => (list as { at: string }[]).map(({ at, ...p }) => (at ? p : null));
const get = async (who = mine) => bare((await api.call('/api/prices', who)).body);
const onion = { key: 'sibul', product: '', shop: 'Lidl', cents: 99, per: '1 kg' };

beforeAll(async () => {
	api = await startApi();
	mine = await api.signUp('me@example.com');
	theirs = await api.signUp('other@example.com');
}, 60_000);
afterAll(() => api.close());

it('tells what to buy for each ingredient, by the key prices are kept under', async () => {
	const ingredients = ['2 sibulat', '2 küüslauguküünt', 'soola ja pipart', '1 l vett'];
	const { body } = await api.call('/api/recipes', mine, 'POST', { title: 'Supp', ingredients });
	const recipe = (await api.call(`/api/recipes/${body!.id as number}`, mine)).body!;
	expect((recipe.ingredients as { buy: unknown }[]).map((i) => i.buy)).toEqual([
		{ key: 'sibul', amount: '2' },
		{ key: 'küüslauk', amount: '2 küünt' },
		null,
		null
	]);
});

it('keeps, replaces and forgets a price, for this home only', async () => {
	const [set] = (await put(onion)).body as unknown as { at: string }[];
	expect(Date.now() - Date.parse(`${set.at.replace(' ', 'T')}Z`)).toBeLessThan(60_000);
	expect(await get()).toEqual([onion]);
	const only = { key: 'sibul', product: '', shop: 'Turuhoone', cents: null, per: '' };
	expect(bare((await put({ ...only, per: '1 kg' })).body)).toEqual([only]);
	expect(await get(theirs)).toEqual([]);
	expect((await put({ key: 'sibul', shop: '', cents: null }, theirs)).status).toBe(200);
	expect(await get()).toEqual([only]);
	expect(bare((await put({ key: 'sibul', shop: '', cents: null })).body)).toEqual([]);
});

it('keeps the exact product, alone or with a price', async () => {
	const athens = { key: 'mozzarella', product: 'Athens', shop: '', cents: null, per: '' };
	expect(bare((await put(athens)).body)).toEqual([athens]);
	const priced = { ...athens, shop: 'Rimi', cents: 189, per: '125 g' };
	expect(bare((await put(priced)).body)).toEqual([priced]);
	expect(bare((await put({ key: 'mozzarella', product: ' ', cents: null })).body)).toEqual([]);
});

it('rejects bad input and strangers', async () => {
	for (const bad of [{ cents: 1.5 }, { cents: -1 }, { cents: 'x' }, { per: 'kg' }, { per: '' }])
		expect((await put({ ...onion, ...bad })).status).toBe(400);
	expect((await put({ ...onion, key: ' ' })).status).toBe(404);
	expect((await put(onion, null)).status).toBe(401);
});

it('lets a home pick its shops', async () => {
	const shops = (body: object) => api.call('/api/household/shops', mine, 'PUT', body);
	expect((await api.call('/api/household', mine)).body!.shops).toBe('ee');
	expect((await shops({ shops: 'es' })).body!.shops).toBe('es');
	expect((await shops({ shops: 'toString' })).status).toBe(404);
	expect((await api.call('/api/household', theirs)).body!.shops).toBe('ee');
});
