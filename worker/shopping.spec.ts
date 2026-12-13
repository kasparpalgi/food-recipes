// Shopping list and week plan on the real Worker with a fresh local D1.
import { afterAll, beforeAll, expect, it } from 'vitest';
import { startApi, type Api } from './test-api';

let api: Api;
let mine: string, theirs: string, sauce: number, soup: number;
const MON = '2026-12-14';
const SUN = '2026-12-20';

const recipe = (title: string, ingredients: string[], servings: number | null = null) =>
	api
		.call('/api/recipes', mine, 'POST', { title, servings, ingredients })
		.then((r) => r.body!.id as number);
const shop = (body: object, who = mine) => api.call('/api/shopping', who, 'POST', body);
const list = async (who = mine) =>
	(await api.call('/api/shopping', who)).body as unknown as {
		id: number;
		name: string;
		amount: string;
		ticked: boolean;
	}[];
const text = async () => (await list()).map((i) => `${i.name}: ${i.amount}`);
const plan = (body: object, who = mine) => api.call('/api/plan', who, 'POST', body);
const week = async (who = mine) =>
	(await api.call(`/api/plan?from=${MON}&to=${SUN}`, who)).body as unknown as { id: number }[];

beforeAll(async () => {
	api = await startApi();
	mine = await api.signUp('me@example.com');
	theirs = await api.signUp('other@example.com');
	sauce = await recipe('Kaste', ['1 keskmine sibul', '500 g kukeseeni'], 2);
	soup = await recipe('Supp', ['2 sibulat', '1 l vett']);
}, 60_000);
afterAll(() => api.close());

it('merges two recipes with onion into one line, scaled to servings', async () => {
	await shop({ recipe: sauce, servings: 4 });
	await shop({ recipe: soup, servings: null });
	expect(await text()).toEqual(['sibul: 4', 'kukeseened: 1 kg']);
	await shop({ text: 'onion' });
	await shop({ text: 'piim (laktoosivaba)' });
	expect(await text()).toEqual(['sibul: 4 + some', 'kukeseened: 1 kg', 'piim (laktoosivaba): ']);
});

it('ticks, starts a ticked food again from zero, and clears the ticked', async () => {
	const [onion, mushrooms] = await list();
	for (const i of [onion, mushrooms])
		expect((await api.call(`/api/shopping/${i.id}`, mine, 'PUT', { ticked: true })).status).toBe(
			204
		);
	await shop({ text: '1 sibul' });
	expect((await list()).map((i) => i.ticked)).toEqual([false, true, false]);
	await api.call('/api/shopping/ticked', mine, 'DELETE');
	expect(await text()).toEqual(['sibul: 1', 'piim (laktoosivaba): ']);
});

it('puts the week on the list once, then only what was planned since', async () => {
	for (const i of await list())
		await api.call(`/api/shopping/${i.id}`, mine, 'PUT', { ticked: true });
	await api.call('/api/shopping/ticked', mine, 'DELETE');

	expect((await plan({ day: MON, recipe: sauce, servings: 4 })).status).toBe(201);
	await plan({ day: SUN, recipe: soup });
	await plan({ day: '2026-12-21', recipe: soup });
	expect(await week()).toMatchObject([
		{ day: MON, title: 'Kaste', servings: 4, listed: false },
		{ day: SUN, title: 'Supp', servings: null, listed: false }
	]);
	await shop({ from: MON, to: SUN });
	await shop({ from: MON, to: SUN });
	expect(await text()).toEqual(['sibul: 4', 'kukeseened: 1 kg']);
	await plan({ day: '2026-12-16', recipe: soup });
	await shop({ from: MON, to: SUN });
	expect(await text()).toEqual(['sibul: 6', 'kukeseened: 1 kg']);
});

it('keeps another account out of my list, plan and recipes', async () => {
	const [item] = await list();
	const [dish] = await week();
	expect(await list(theirs)).toEqual([]);
	expect(await week(theirs)).toEqual([]);
	expect((await shop({ recipe: sauce }, theirs)).status).toBe(404);
	expect((await plan({ day: MON, recipe: sauce }, theirs)).status).toBe(404);
	const tick = await api.call(`/api/shopping/${item.id}`, theirs, 'PUT', { ticked: true });
	expect(tick.status).toBe(404);
	await api.call(`/api/plan/${dish.id}`, theirs, 'DELETE');
	expect(await week()).toHaveLength(3);
	expect((await api.call('/api/shopping', null)).status).toBe(401);
	expect((await api.call(`/api/plan?from=${MON}&to=${SUN}`, null)).status).toBe(401);
});

it('rejects bad input', async () => {
	for (const bad of [{}, { text: ' ' }, { from: MON }, { from: '2026-99-99', to: SUN }])
		expect((await shop(bad)).status).toBe(400);
	for (const bad of [{ recipe: sauce }, { day: MON }, { day: MON, recipe: sauce, servings: 0 }])
		expect((await plan(bad)).status).toBe(400);
});

it('takes a dish off the week', async () => {
	const [dish] = await week();
	expect((await api.call(`/api/plan/${dish.id}`, mine, 'DELETE')).status).toBe(204);
	expect(await week()).toHaveLength(2);
});
