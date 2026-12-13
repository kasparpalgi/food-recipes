import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { startApi, type Api } from './test-api';

let api: Api;
let web: Server;
let site: string;
let token: string;
/** What Kimi was asked, newest last. */
const asked: { path: string; body: Record<string, unknown> }[] = [];
let answer: object | null;
let failure = 500;

// One server stands in for Kimi and for the pages its search finds.
beforeAll(async () => {
	web = createServer((req, res) => {
		let body = '';
		req.on('data', (chunk) => (body += chunk));
		req.on('end', () => {
			const path = req.url!;
			if (req.method === 'POST')
				asked.push({ path, body: JSON.parse(body) as Record<string, unknown> });
			if (path === '/tools/search') {
				const urls = ['/gone', '/forum', '/soup'].map((p) => ({ url: site + p }));
				return res.end(JSON.stringify({ search_results: urls }));
			}
			if (path === '/chat/completions') {
				if (!answer) return res.writeHead(failure).end();
				const message = { content: JSON.stringify(answer) };
				return res.end(JSON.stringify({ choices: [{ message }] }));
			}
			if (path === '/gone') return res.writeHead(404).end();
			res.setHeader('Content-Type', 'text/html');
			res.end(`<title>Page</title><meta property="og:image" content="${path}.jpg"><p>Text</p>`);
		});
	});
	await new Promise<void>((ready) => web.listen(0, '127.0.0.1', ready));
	site = `http://127.0.0.1:${(web.address() as AddressInfo).port}`;
	api = await startApi({ KIMI_URL: site, KIMI_API_KEY: 'test' });
	token = await api.signUp('fill@example.com');
});
afterAll(async () => {
	web.close();
	await api.close();
});

const fill = (body: object, as: string | null = token) =>
	api.call('/api/ai-fill', as, 'POST', body);

it('returns only what is missing, with the link and picture of pages it opened', async () => {
	answer = {
		link: 2,
		picture: 1,
		prep_min: 10,
		cook_min: 0,
		tags: ['oven', 'made up'],
		notes: 'Maitse enne. Siis lisa soo',
		description: 'Not asked for'
	};
	const { status, body } = await fill({ title: 'Supp', description: 'Minu', servings: 4 });
	expect(status).toBe(200);
	expect(body).toMatchObject({
		prep_min: 10,
		cook_min: 0,
		tags: ['oven'],
		notes: 'Maitse enne.',
		// The page that is gone is not counted.
		links: [{ url: `${site}/soup`, comment: '' }],
		image_url: `${site}/forum.jpg`
	});
	expect(body).not.toHaveProperty('description');
	expect(body).not.toHaveProperty('servings');
	expect(asked.at(-2)!.body.text_query).toBe('Supp retsept');
});

it('gives no link or picture when no page fits', async () => {
	answer = { link: 0, picture: 9 };
	expect((await fill({ title: 'Supp' })).body).toMatchObject({ links: [], image_url: null });
});

it('keeps the link and picture the recipe has', async () => {
	answer = { link: 1, picture: 1 };
	const links = [{ url: `${site}/mine`, comment: '' }];
	const { body } = await fill({ title: 'Supp', links, has_picture: true });
	expect(body).toMatchObject({ links: [], image_url: null });
});

it('asks nobody when nothing is missing', async () => {
	const before = asked.length;
	const full = { category: 'a', description: 'a', servings: 1, prep_min: 0, cook_min: 0 };
	const lists = { ingredients: ['a'], steps: 'a', notes: 'a', tags: ['a'] };
	const links = [{ url: site, comment: '' }];
	const { status } = await fill({ title: 'Supp', ...full, ...lists, links, has_picture: true });
	expect(status).toBe(200);
	expect(asked.length).toBe(before);
});

it('needs a login and a title, and says when the AI fails', async () => {
	expect((await fill({ title: 'Supp' }, null)).status).toBe(401);
	expect((await fill({ title: '' })).status).toBe(400);
	answer = null;
	expect((await fill({ title: 'Supp' })).status).toBe(502);
	failure = 429;
	expect((await fill({ title: 'Supp' })).status).toBe(429);
});
