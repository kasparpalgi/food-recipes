// Shopping list and week plan on the real Worker with a fresh local D1.
import { afterAll, beforeAll, expect, it } from 'vitest';
import { startApi, type Api } from './test-api';

let api: Api;
let mine: string, theirs: string, sauce: number, soup: number;
const MON = '2026-12-14';
const SUN = '2026-12-20';

const recipe = (title: string, ingredients: string[], servings: number | null = null) =>
	api
		// Private: anyone may shop a public one.
		.call('/api/recipes', mine, 'POST', { title, servings, ingredients, visibility: 'me' })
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

it('puts one line of a recipe on the list, even a food always at home', async () => {
	for (const i of await list())
		await api.call(`/api/shopping/${i.id}`, mine, 'PUT', { ticked: true });
	await api.call('/api/shopping/ticked', mine, 'DELETE');
	await api.call('/api/pantry', mine, 'POST', { text: 'sibul', always: true });
	await shop({ recipe: sauce, servings: 4 });
	expect(await text()).toEqual(['kukeseened: 1 kg']);
	await shop({ recipe: sauce, servings: 4, line: 0 });
	expect(await text()).toEqual(['kukeseened: 1 kg', 'sibul: 2']);
	expect((await shop({ recipe: sauce, line: 9 })).status).toBe(404);
	expect((await shop({ recipe: sauce, line: -1 })).status).toBe(400);
	expect((await shop({ recipe: sauce, line: 0 }, theirs)).status).toBe(404);
});

it('puts what is in the basket in the pantry, as a new pack, and off the list', async () => {
	await api.call('/api/pantry', mine, 'POST', { text: '200 g kukeseeni', expires: MON });
	const [mushrooms, onion] = await list();
	await api.call(`/api/shopping/${mushrooms.id}`, mine, 'PUT', { ticked: true });
	await shop({ text: 'piim' });
	await api.call(`/api/shopping/${onion.id}`, mine, 'PUT', { ticked: true });

	const left = await api.call('/api/shopping/ticked/pantry', mine, 'POST');
	expect(left.body).toMatchObject([{ name: 'piim', ticked: false }]);
	expect((await api.call('/api/pantry', mine)).body).toMatchObject([
		{ name: 'kukeseened', amount: '1 kg', expires: null, always: false },
		{ name: 'sibul', amount: '2', expires: null, always: true }
	]);
	expect((await api.call('/api/pantry', theirs)).body).toEqual([]);
	expect((await api.call('/api/shopping/ticked/pantry', null, 'POST')).status).toBe(401);
});

it('shows on the week the dishes made, planned or not', async () => {
	const [from, to] = ['2026-11-30', '2026-12-06'];
	await plan({ day: '2026-12-01', recipe: soup });
	await plan({ day: '2026-12-02', recipe: soup });
	for (const [id, on] of [
		[soup, '2026-12-01'],
		[sauce, '2026-12-03'],
		[sauce, '2026-12-07']
	] as const)
		await api.call(`/api/recipes/${id}/cooked`, mine, 'POST', { on });
	const days = (who: string) => api.call(`/api/plan?from=${from}&to=${to}`, who);
	expect((await days(mine)).body).toMatchObject([
		{ day: '2026-12-01', title: 'Supp', made: true },
		{ day: '2026-12-02', title: 'Supp', made: false },
		{ day: '2026-12-03', title: 'Kaste', made: true, id: null, servings: null }
	]);
	expect((await days(theirs)).body).toEqual([]);
});

it('deletes one line, bought or not, from my list only', async () => {
	await shop({ text: '2 sidrunit' });
	const before = await list();
	const lemon = before.at(-1)!;
	await api.call(`/api/shopping/${lemon.id}`, theirs, 'DELETE');
	expect(await list()).toHaveLength(before.length);
	const { body } = await api.call(`/api/shopping/${lemon.id}`, mine, 'DELETE');
	expect(body).toHaveLength(before.length - 1);
	expect((await list()).map((i) => i.id)).not.toContain(lemon.id);
});

it('takes servings that are not whole, and how many times to make one that has none', async () => {
	const clear = async () => {
		for (const i of await list()) await api.call(`/api/shopping/${i.id}`, mine, 'DELETE');
	};
	await api.call('/api/pantry', mine, 'POST', { text: 'sibul', always: false });
	await clear();
	// 400 of the sauce's 500 g.
	await shop({ recipe: sauce, servings: 1.6, line: 1 });
	expect(await text()).toEqual(['kukeseened: 400 g']);
	await clear();
	await shop({ recipe: soup, servings: 1.5, line: 0 });
	expect(await text()).toEqual(['sibul: 3']);

	await clear();
	for (const d of await week()) await api.call(`/api/plan/${d.id}`, mine, 'DELETE');
	await plan({ day: MON, recipe: sauce, servings: 1.6 });
	await plan({ day: SUN, recipe: soup, servings: 1.5 });
	expect(await week()).toMatchObject([{ servings: 1.6 }, { servings: null }]);
	await shop({ from: MON, to: SUN });
	expect(await text()).toContain('kukeseened: 400 g');
});
