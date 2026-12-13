// What to cook: own recipes ranked by the pantry, and new ones from pages that were opened.
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { DEFAULT_TASTE } from './suggest';
import { startApi, type Api } from './test-api';

let api: Api;
let web: Server;
let site: string;
let token: string;
/** What Kimi was asked, newest last. */
const asked: Record<string, unknown>[] = [];
/** Kimi's answers, in turn. null: it fails with `failure`. */
let answers: (object | null)[] = [];
let failure = 500;
let sauce: number, fries: number;

// One server stands in for Kimi and for the pages its search finds.
beforeAll(async () => {
	web = createServer((req, res) => {
		let body = '';
		req.on('data', (chunk) => (body += chunk));
		req.on('end', () => {
			const path = req.url!;
			if (req.method === 'POST') asked.push(JSON.parse(body) as Record<string, unknown>);
			if (path === '/tools/search') {
				const urls = ['/gone', '/stew', '/stew'].map((p) => ({ url: site + p }));
				return res.end(JSON.stringify({ search_results: urls }));
			}
			if (path === '/chat/completions') {
				const answer = answers.shift();
				if (!answer) return res.writeHead(failure).end();
				const message = { content: JSON.stringify(answer) };
				return res.end(JSON.stringify({ choices: [{ message }] }));
			}
			if (path === '/gone') return res.writeHead(404).end();
			res.setHeader('Content-Type', 'text/html');
			res.end(`<title>Stew</title><meta property="og:image" content="${path}.jpg"><p>Text</p>`);
		});
	});
	await new Promise<void>((ready) => web.listen(0, '127.0.0.1', ready));
	site = `http://127.0.0.1:${(web.address() as AddressInfo).port}`;
	api = await startApi({ KIMI_URL: site, KIMI_API_KEY: 'test' });
	token = await api.signUp('cook@example.com');
	const add = async (title: string, ingredients: string[]) =>
		(
			await api.call('/api/recipes', token, 'POST', {
				title,
				ingredients,
				steps: 'Tee.',
				cook_min: 20
			})
		).body!.id as number;
	fries = await add('Praekartul', ['1 kg kartuleid', 'soola']);
	sauce = await add('Kukeseenekaste', ['500 g kukeseeni', '200 ml koort', '1 sibul', 'pipart']);
	await add('Pole koostisosi', []);
	for (const text of ['200 ml koort', '1 kg kartuleid', 'sool'])
		await api.call('/api/pantry', token, 'POST', { text, always: text === 'sool' });
}, 60_000);
afterAll(async () => {
	web.close();
	await api.close();
});

const suggest = (body: object, as: string | null = token) =>
	api.call('/api/suggest', as, 'POST', body);
const pantryId = async (name: string) =>
	((await api.call('/api/pantry', token)).body as unknown as { id: number; name: string }[]).find(
		(i) => i.name === name
	)!.id;

it('keeps my taste, the default one until I change it', async () => {
	expect((await api.call('/api/suggest', token)).body).toEqual({ taste: DEFAULT_TASTE });
	const put = await api.call('/api/suggest', token, 'PUT', { taste: ' Kala ja köögiviljad ' });
	expect(put.body).toEqual({ taste: 'Kala ja köögiviljad' });
	expect((await api.call('/api/suggest', token)).body).toEqual({ taste: 'Kala ja köögiviljad' });
});

it('ranks my recipes by what they use up, and keeps what is missing to itself', async () => {
	answers = [
		{
			mine: [
				{ id: sauce, why: 'Kasutab koore ära.' },
				{ id: 999, why: 'Made up' }
			],
			query: ''
		}
	];
	const { status, body } = await suggest({ note: 'midagi kerget', use: [await pantryId('koor')] });
	expect(status).toBe(200);
	expect(body).toEqual({
		mine: [
			{
				id: sauce,
				title: 'Kukeseenekaste',
				minutes: 20,
				uses: ['koor'],
				// Pepper doesn't count.
				missing: ['kukeseened', 'sibul'],
				why: 'Kasutab koore ära.'
			}
		],
		web: []
	});
	type Sent = { recipes: { id: number }[] };
	const sent = JSON.parse((asked.at(-1)!.messages as { content: string }[])[1].content) as Sent;
	expect(sent).toMatchObject({ taste: 'Kala ja köögiviljad', wish: 'midagi kerget', web: false });
	// The one without ingredients is not sent; the potatoes lack nothing, but use nothing up.
	expect(sent.recipes.map((r) => r.id)).toEqual([sauce, fries]);
});

it('searches the web when asked, and offers only pages it opened', async () => {
	answers = [
		{ mine: [], query: 'koor hautis retsept' },
		{
			web: [
				{ page: 1, title: 'Hautis', why: 'Kerge.', missing: ['porgand'] },
				{ page: 7, title: 'x', why: '', missing: [] }
			]
		}
	];
	const { body } = await suggest({ use: [], web: true });
	expect(body).toEqual({
		mine: [],
		web: [
			{
				url: `${site}/stew`,
				image: `${site}/stew.jpg`,
				title: 'Hautis',
				why: 'Kerge.',
				missing: ['porgand']
			}
		]
	});
	expect(asked.at(-2)!.text_query).toBe('koor hautis retsept');
});

it('needs a login, and says when the AI fails', async () => {
	expect((await suggest({}, null)).status).toBe(401);
	answers = [null];
	expect((await suggest({})).status).toBe(502);
	failure = 429;
	answers = [null];
	expect((await suggest({})).status).toBe(429);
});
