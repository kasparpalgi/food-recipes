// Who sees a recipe (worker/access.ts), and what anyone may read without a login (worker/public.ts).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { homeHead, recipeHead } from './head';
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

	it('shows a public one to everyone, in every home, with my address only to my homes', async () => {
		const { body } = await api.call('/api/household', mari, 'POST', { name: 'Her own' });
		expect(await titles(mari, (body as { home: number }).home)).toEqual(['Kõrvitsa supp']);
		expect(await titles(stranger)).toEqual(['Kõrvitsa supp']);
		expect((await api.call(`/api/recipes/${soup}`, mari)).body).toMatchObject({
			added_by: 'me@example.com'
		});
		expect((await api.call(`/api/recipes/${soup}`, stranger)).body).toMatchObject({ added_by: '' });
		expect((await api.call(`/api/recipes/${secret}`, stranger)).status).toBe(404);
		expect((await api.call(`/api/recipes/${soup}`, me)).body).toMatchObject({ added_by: null });
	});

	it('picks a public 5-star one of the day, for anyone', async () => {
		const daily = async () =>
			(await api.call('/api/daily', null)).body!.recipe as { title: string } | null;
		expect(await daily()).toBeNull();
		await api.call(`/api/recipes/${secret}/rating`, me, 'PUT', { stars: 5 });
		expect(await daily()).toBeNull();
		await api.call(`/api/recipes/${soup}/rating`, me, 'PUT', { stars: 5 });
		expect(await daily()).toMatchObject({ title: 'Kõrvitsa supp', tags: [], average: 5 });
		await api.call(`/api/recipes/${soup}/rating`, mari, 'PUT', { stars: 4 });
		expect(await daily()).toBeNull();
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
	});

	it("lists, searches and filters the public ones without a login, by everyone's stars", async () => {
		const list = async (query = '') =>
			(await api.call(`/api/recipes${query}`, null)).body as never as Record<string, unknown>[];
		expect(await list()).toMatchObject([{ title: 'Kõrvitsa supp', added_by: '', stars: null }]);
		expect(await list('?q=supp&tag=easy')).toEqual([]);
		expect(await list('?q=kõrvitsa')).toHaveLength(1);
		// 5 from me, 4 from mari (who also shares a home with me): no "mine" without a login.
		expect(await list('?stars=4')).toMatchObject([{ average: 4.5 }]);
		expect(await list('?stars=5&rated=average')).toEqual([]);
		expect((await api.call('/api/tags', null)).status).toBe(200);
		expect((await api.call('/api/categories', null)).status).toBe(200);
		expect((await api.call('/api/flags', null)).status).toBe(200);
	});

	it('lists the public ones in the sitemap, by their address with the title', async () => {
		const xml = await (await api.download('/sitemap.xml')).text();
		expect(xml).toContain('<loc>https://retsept.ezysmart.ee/</loc>');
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
		created_at: '2026-12-14 09:00:00',
		updated_at: '2026-12-15 10:00:00',
		visibility: 'public',
		tags: ['easy'],
		ingredients: [{ amount: '2', unit: 'tl', food: 'suhkrut', note: '', buy: null }],
		links: [],
		images: [
			{ id: 1, key: 'step.jpg', step: 0 },
			{ id: 2, key: 'abc.jpg', step: null }
		],
		pictures: [],
		guest: true as const,
		added_by: null,
		stars: null,
		cooked: [],
		others: [],
		homes: []
	};
	const head = recipeHead(recipe);

	it('has a canonical address, a description and a picture', () => {
		expect(head).toContain(
			'<link rel="canonical" href="https://retsept.ezysmart.ee/recipes/3-pie-script">'
		);
		expect(head).toContain('<meta name="description" content="2 tl suhkrut">');
		expect(head).toContain('content="https://retsept.ezysmart.ee/api/images/abc.jpg"');
	});

	it('falls back to the site picture, as Google needs one for a Recipe', () => {
		const bare = recipeHead({ ...recipe, images: [] });
		expect(bare).toContain('property="og:image" content="https://retsept.ezysmart.ee/og.png"');
		expect(bare).toContain('"image":["https://retsept.ezysmart.ee/og.png"]');
	});

	it('lists the main picture first, then the steps and linked pictures', () => {
		const ld = recipeHead({ ...recipe, pictures: [{ url: 'https://x.ee/a.jpg', step: 1 }] });
		expect(ld).toContain(
			'"image":["https://retsept.ezysmart.ee/api/images/abc.jpg","https://retsept.ezysmart.ee/api/images/step.jpg","https://x.ee/a.jpg"]'
		);
		expect(ld).toContain('"author":{"@type":"Organization","name":"Rets Ept"');
	});

	it('names the cuisine from a cuisine tag, and none without one', () => {
		expect(recipeHead({ ...recipe, tags: ['polish', 'easy'] })).toContain(
			'"recipeCuisine":"polish"'
		);
		expect(head).not.toContain('recipeCuisine');
	});

	it('has a schema.org Recipe that cannot end its script early', () => {
		const ld = head.match(/<script type="application\/ld\+json">(.*)<\/script>/)![1];
		expect(ld).not.toContain('</script>');
		expect(JSON.parse(ld)).toMatchObject({
			'@type': 'Recipe',
			name: 'Pie </script>',
			datePublished: '2026-12-14T09:00:00Z',
			dateModified: '2026-12-15T10:00:00Z',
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

describe('the head of the front page', () => {
	const head = homeHead();

	it('names the site, says what it is and points to itself', () => {
		expect(head).toContain('<title>Rets Ept · Retsilt maitsev</title>');
		expect(head).toContain('<link rel="canonical" href="https://retsept.ezysmart.ee/">');
		expect(head).toMatch(/<meta name="description" content="Retseptid [^"]+">/);
		expect(head).toContain('property="og:image" content="https://retsept.ezysmart.ee/og.png"');
		const ld: unknown = JSON.parse(
			head.match(/<script type="application\/ld\+json">(.*)<\/script>/)![1]
		);
		expect(ld).toMatchObject({
			'@type': 'WebSite',
			name: 'Rets Ept',
			url: 'https://retsept.ezysmart.ee/'
		});
	});
});
