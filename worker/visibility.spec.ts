// Who sees a recipe (worker/access.ts), and what anyone may read without a login (worker/public.ts).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { headOf } from './public';
import { startApi, type Api } from './test-api';

let api: Api;
let me: string, mari: string, stranger: string;
let soup: number, secret: number;

const add = async (title: string, visibility?: string) =>
	(await api.call('/api/recipes', me, 'POST', { title, ingredients: ['1 kg kapsast'], visibility }))
		.body!.id as number;
const titles = async (who: string, home = 0) =>
	(
		(await api.call('/api/recipes', who, 'GET', undefined, { home })).body as never as {
			title: string;
		}[]
	).map((r) => r.title);

beforeAll(async () => {
	api = await startApi();
	me = await api.signUp('me@example.com');
	mari = await api.signUp('mari@example.com');
	stranger = await api.signUp('stranger@example.com');
	await api.call('/api/household/invites', me, 'POST', { email: 'mari@example.com' });
	await api.call('/api/household/join', mari, 'POST', { token: api.linkTo('mari@example.com') });
	soup = await add('Kõrvitsa supp');
	secret = await add('Secret', 'me');
}, 60_000);
afterAll(() => api.close());

describe('visibility', () => {
	it('is public when not told, and stays as it was when saved again without it', async () => {
		expect((await api.call(`/api/recipes/${soup}`, me)).body).toMatchObject({
			visibility: 'public'
		});
		await api.call(`/api/recipes/${secret}`, me, 'PUT', { title: 'Secret' });
		expect((await api.call(`/api/recipes/${secret}`, me)).body).toMatchObject({ visibility: 'me' });
	});

	it('shows a public one to everyone I share a home with, in every home they open', async () => {
		const { body } = await api.call('/api/household', mari, 'POST', { name: 'Her own' });
		expect(await titles(mari, (body as { home: number }).home)).toEqual(['Kõrvitsa supp']);
		expect(await titles(stranger)).toEqual([]);
		// Its link still opens it, read-only, as it does for anyone.
		expect((await api.call(`/api/recipes/${soup}`, stranger)).body).toMatchObject({ guest: true });
		expect((await api.call(`/api/recipes/${secret}`, stranger)).status).toBe(404);
		expect((await api.call(`/api/recipes/${soup}`, me)).body).not.toHaveProperty('guest');
	});

	it('shows one private to me to nobody else', async () => {
		expect(await titles(me)).toEqual(['Kõrvitsa supp', 'Secret']);
		expect((await api.call(`/api/recipes/${secret}`, mari)).status).toBe(404);
	});

	it("lets anyone read a public one without a login, without anybody's address or stars", async () => {
		const { status, body } = await api.call(`/api/recipes/${soup}`, null);
		expect(status).toBe(200);
		expect(body).toMatchObject({ title: 'Kõrvitsa supp', added_by: null, others: [] });
		expect(body).not.toHaveProperty('user_id');
		expect((await api.call(`/api/recipes/${secret}`, null)).status).toBe(404);
		expect((await api.call('/api/recipes', null)).status).toBe(401);
	});

	it('lists the public ones in the sitemap, by their address with the title', async () => {
		const xml = await (await api.download('/sitemap.xml')).text();
		expect(xml).toContain(`https://retsept.ezysmart.ee/recipes/${soup}-korvitsa-supp</loc>`);
		expect(xml).not.toContain(`/recipes/${secret}-`);
	});
});

describe('the head of a public recipe page', () => {
	const recipe = {
		id: 3,
		title: 'Pie </script>',
		description: '',
		category: 'Küpsetised',
		servings: 4,
		prep_min: 10,
		cook_min: 30,
		image_url: null,
		steps: 'Mix.\nBake.',
		notes: '',
		updated_at: '2026-12-15 10:00:00',
		visibility: 'public',
		tags: ['easy'],
		ingredients: [{ amount: '2', unit: 'tl', food: 'suhkrut', note: '', buy: null }],
		links: [],
		images: [{ id: 1, key: 'abc.jpg' }],
		guest: true as const,
		added_by: null,
		stars: null,
		cooked: [],
		others: [],
		homes: []
	};
	const head = headOf(recipe);

	it('has a canonical address, a description and a picture', () => {
		expect(head).toContain(
			'<link rel="canonical" href="https://retsept.ezysmart.ee/recipes/3-pie-script">'
		);
		expect(head).toContain('<meta name="description" content="2 tl suhkrut">');
		expect(head).toContain('content="https://retsept.ezysmart.ee/api/images/abc.jpg"');
	});

	it('has a schema.org Recipe that cannot end its script early', () => {
		const ld = head.match(/<script type="application\/ld\+json">(.*)<\/script>/)![1];
		expect(ld).not.toContain('</script>');
		expect(JSON.parse(ld)).toMatchObject({
			'@type': 'Recipe',
			name: 'Pie </script>',
			totalTime: 'PT40M',
			recipeIngredient: ['2 tl suhkrut'],
			recipeInstructions: [
				{ '@type': 'HowToStep', text: 'Mix.' },
				{ '@type': 'HowToStep', text: 'Bake.' }
			]
		});
		expect(head).toContain('<title>Pie &lt;/script&gt; · Rets Ept</title>');
	});
});
