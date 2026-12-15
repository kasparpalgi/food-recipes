// Several homes, on the real Worker: what is in each, and where recipes go when somebody leaves.
// The recipes here are private to the household; public ones: visibility.spec.ts.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startApi, type Api } from './test-api';

type Home = { home: number; homes: { id: number; name: string }[]; elsewhere: number };
let api: Api;
let me: string, mari: string, jaan: string;
let family: number, cottage: number, maris: number, jaans: number, soup: number, pie: number;

const at = async (home: number, who: string, path: string, method = 'GET', body?: unknown) =>
	(await api.call(`/api/${path}`, who, method, body, { home })).body as never;
const status = async (home: number, who: string, path: string, method = 'GET', body?: unknown) =>
	(await api.call(`/api/${path}`, who, method, body, { home })).status;
const homeOf = (who: string, home = 0): Promise<Home> => at(home, who, 'household');
const titles = async (home: number, who: string) =>
	((await at(home, who, 'recipes')) as { title: string }[]).map((r) => r.title);
const add = async (home: number, who: string, title: string, ingredients = ['1 kg kapsast']) =>
	(
		(await at(home, who, 'recipes', 'POST', { title, ingredients, visibility: 'homes' })) as {
			id: number;
		}
	).id;
const idOf = async (email: string) =>
	(await api.db
		.prepare('SELECT id FROM users WHERE email = ?')
		.bind(email)
		.first<{ id: number }>())!.id;
async function join(home: number, host: string, guest: string, email: string) {
	await at(home, host, 'household/invites', 'POST', { email });
	await at(0, guest, 'household/join', 'POST', { token: api.linkTo(email) });
}
const leave = async (home: number, who: string, email: string) =>
	status(home, who, `household/members/${await idOf(email)}`, 'DELETE');

beforeAll(async () => {
	api = await startApi();
	me = await api.signUp('me@example.com');
	mari = await api.signUp('mari@example.com');
	jaan = await api.signUp('jaan@example.com');
	family = (await homeOf(me)).home;
	maris = (await homeOf(mari)).home;
	jaans = (await homeOf(jaan)).home;
	soup = await add(family, me, 'Soup');
	await join(family, me, mari, 'mari@example.com');
	const made: Home = await at(family, me, 'household', 'POST', { name: 'Cottage' });
	cottage = made.home;
	await join(cottage, me, jaan, 'jaan@example.com');
	pie = await add(cottage, me, 'Pie');
}, 60_000);
afterAll(() => api.close());

describe('homes', () => {
	it('a new one opens empty, and says how many of my recipes are elsewhere', async () => {
		expect(await homeOf(me, cottage)).toMatchObject({
			home: cottage,
			homes: [
				{ id: family, name: 'me' },
				{ id: cottage, name: 'Cottage' }
			],
			elsewhere: 1
		});
		expect(await status(family, me, 'household', 'POST', { name: ' ' })).toBe(400);
	});

	it('shows a recipe to the people in its homes, whichever home they open', async () => {
		expect(await titles(family, me)).toEqual(['Pie', 'Soup']);
		expect(await titles(cottage, me)).toEqual(['Pie', 'Soup']);
		expect(await titles(family, mari)).toEqual(['Soup']);
		expect(await titles(cottage, jaan)).toEqual(['Pie']);
		// Asking for a home you are not in opens your own.
		expect(await titles(cottage, mari)).not.toContain('Pie');
		expect(await titles(family, jaan)).not.toContain('Soup');
		expect(await status(cottage, mari, `recipes/${pie}`)).toBe(404);
	});

	it('the plan, the shopping list, the pantry and the made days are shared, one each per home', async () => {
		await at(family, mari, 'plan', 'POST', { day: '2026-12-14', recipe: soup });
		await at(family, mari, 'shopping', 'POST', { text: '1 l piima' });
		await at(family, mari, 'pantry', 'POST', { text: 'soola' });
		await at(family, mari, `recipes/${soup}/cooked`, 'POST', { on: '2026-12-01' });
		const week = 'plan?from=2026-12-14&to=2026-12-20';
		for (const [home, n] of [
			[family, 1],
			[cottage, 0]
		])
			for (const path of [week, 'shopping', 'pantry'])
				expect(await at(home, me, path), path).toHaveLength(n);
		expect(await at(family, me, `recipes/${soup}`)).toMatchObject({ cooked: ['2026-12-01'] });
		expect(await at(family, me, 'recipes')).toContainEqual(
			expect.objectContaining({ title: 'Soup', last_cooked: '2026-12-01' })
		);
		const [{ id }] = (await at(family, me, 'shopping')) as { id: number }[];
		expect(await status(cottage, jaan, `shopping/${id}`, 'PUT', { ticked: true })).toBe(404);
	});

	it('who added a recipe puts it in their other homes, never in a home they are not in', async () => {
		const recipe = { title: 'Soup', ingredients: [] };
		const save = (home: number, homes?: number[]) =>
			status(home, me, `recipes/${soup}`, 'PUT', { ...recipe, homes });
		expect(await save(family, [cottage, jaans])).toBe(200);
		expect(await titles(cottage, jaan)).toEqual(['Pie', 'Soup']);
		expect(await at(family, me, `recipes/${soup}`)).toMatchObject({ homes: [cottage] });
		expect(await at(family, mari, `recipes/${soup}`)).toMatchObject({ homes: [] });
		await save(family); // Not told: no change.
		expect(await titles(cottage, jaan)).toEqual(['Pie', 'Soup']);
		await save(family, []);
		expect(await titles(cottage, jaan)).toEqual(['Pie']);
		expect(await at(family, me, `recipes/${soup}`)).toMatchObject({ visibility: 'homes' });
	});

	it('adds all my recipes to a home at once', async () => {
		expect(await at(cottage, me, 'household/recipes', 'POST')).toMatchObject({ elsewhere: 0 });
		expect(await titles(cottage, jaan)).toEqual(['Pie', 'Soup']);
	});

	it('leaving takes my recipes along, to a home only I am in', async () => {
		await join(family, me, jaan, 'jaan@example.com');
		await add(cottage, jaan, 'Jam');
		expect(await leave(cottage, me, 'jaan@example.com')).toBe(200);
		expect(await titles(cottage, me)).toEqual(['Pie', 'Soup']);
		expect(await titles(family, me)).not.toContain('Jam'); // Not shown to people he did not choose.
		expect(await titles(jaans, jaan)).toEqual(['Jam', 'Soup']);
	});

	it('makes such a home if there is none', async () => {
		expect(await leave(maris, mari, 'mari@example.com')).toBe(200);
		expect((await homeOf(mari)).homes).toEqual([{ id: family, name: 'me' }]);
		await add(family, mari, 'Cake');
		expect(await leave(family, me, 'mari@example.com')).toBe(200);
		const { home, homes } = await homeOf(mari);
		expect(homes).toEqual([{ id: home, name: 'mari' }]);
		expect(await titles(home, mari)).toEqual(['Cake']);
	});

	it('an empty home is deleted, but never the last one or one with recipes only there', async () => {
		const lone = await api.signUp('lone@example.com');
		const { home } = await homeOf(lone);
		const go = (from: number) => leave(from, lone, 'lone@example.com');
		expect(await go(home)).toBe(409);
		const { home: second }: Home = await at(home, lone, 'household', 'POST', { name: 'Two' });
		await add(second, lone, 'Tea');
		await at(second, lone, 'pantry', 'POST', { text: 'soola' });
		// The first one is theirs alone, so the recipe can go there.
		expect(await go(second)).toBe(200);
		expect(await titles(home, lone)).toEqual(['Tea']);
		const left = await api.db
			.prepare(
				'SELECT COUNT(*) AS n FROM homes h LEFT JOIN pantry p ON p.home_id = h.id WHERE h.id = ?'
			)
			.bind(second)
			.first();
		expect(left).toEqual({ n: 0 });

		await join(home, lone, mari, 'mari@example.com');
		const { home: third }: Home = await at(home, lone, 'household', 'POST', { name: 'Three' });
		await add(third, lone, 'Secret');
		expect(await go(third)).toBe(409); // The other home is shared with Mari.
	});
});
