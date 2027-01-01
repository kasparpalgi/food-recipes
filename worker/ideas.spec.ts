// Ideas: new dishes by my taste and the recipes I like, never one I have.
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { DEFAULT_TASTE } from './suggest';
import { startApi, type Api } from './test-api';

let api: Api;
let kimi: Server;
let token: string;
/** What Kimi was asked, newest last. */
let asked: { model: string; messages: { content: string }[] }[] = [];
/** Kimi's answers, in turn. null: it fails with `failure`. */
let answers: (object | null)[] = [];
let failure = 500;

beforeAll(async () => {
	kimi = createServer((req, res) => {
		let body = '';
		req.on('data', (chunk) => (body += chunk));
		req.on('end', () => {
			asked.push(JSON.parse(body) as (typeof asked)[number]);
			const answer = answers.shift();
			if (!answer) return res.writeHead(failure).end();
			res.end(JSON.stringify({ choices: [{ message: { content: JSON.stringify(answer) } }] }));
		});
	});
	await new Promise<void>((ready) => kimi.listen(0, '127.0.0.1', ready));
	const url = `http://127.0.0.1:${(kimi.address() as AddressInfo).port}`;
	api = await startApi({ KIMI_URL: url, KIMI_API_KEY: 'test' });
	token = await api.signUp('cook@example.com');
	const add = await api.call('/api/recipes', token, 'POST', { title: 'Seljanka', steps: 'Tee.' });
	const id = add.body!.id as number;
	await api.call(`/api/recipes/${id}/rating`, token, 'PUT', { stars: 5 });
	await api.call(`/api/recipes/${id}/cooked`, token, 'POST', { on: '2026-12-01' });
	await api.call('/api/pantry', token, 'POST', { text: '200 ml koort' });
}, 60_000);
afterAll(async () => {
	kimi.close();
	await api.close();
});

const ideas = (body: object, as: string | null = token, lang = 'en') => {
	asked = [];
	return api.call('/api/ideas', as, 'POST', body, { lang });
};
const sent = (n = 0) => JSON.parse(asked[n].messages[1].content) as Record<string, unknown>;

it('suggests new dishes by my taste and my recipes, and none I have', async () => {
	const dish = (title: string) => ({ title, minutes: 25, why: 'Sobib.' });
	answers = [
		{
			ideas: [
				dish('Borš'),
				dish(' seljanka '),
				dish('Borš'),
				dish(''),
				...'abcdefghij'.split('').map(dish)
			]
		}
	];
	const { status, body } = await ideas({});
	expect(status).toBe(200);
	const titles = (body as unknown as { title: string }[]).map((i) => i.title);
	expect(titles).toEqual(['Borš', ...'abcdefghi'.split('')]);
	expect((body as unknown as object[])[0]).toEqual(dish('Borš'));
	expect(sent()).toMatchObject({
		taste: DEFAULT_TASTE,
		recipes: [{ title: 'Seljanka', stars: 5, cooked: 1 }]
	});
	// Without the pantry, the AI is not told what is at home.
	expect(sent()).not.toHaveProperty('at_home');
	expect(sent()).not.toHaveProperty('wish');
});

it('considers what is at home when asked', async () => {
	answers = [{ ideas: [] }];
	expect((await ideas({ pantry: true })).body).toEqual([]);
	expect(sent().at_home).toEqual([{ food: 'koor', best_before: null }]);
});

it('picks in English, then puts them in Estonian', async () => {
	const english = { ideas: [{ title: 'Meatballs', minutes: 25, why: 'Quick.' }] };
	const estonian = [{ title: 'Lihapallid', minutes: 25, why: 'Kiire.' }];
	answers = [english, { ideas: estonian }];
	expect((await ideas({}, token, 'et')).body).toEqual(estonian);
	expect(sent(1)).toEqual(english);
	expect(asked[0].model).not.toBe(asked[1].model);
	// Not translated: still the ideas, in English.
	answers = [english, null];
	expect(await ideas({}, token, 'et')).toEqual({ status: 200, body: english.ideas });
});

it('passes on my own prompt', async () => {
	answers = [{ ideas: [] }];
	await ideas({ wish: ' ainult supid ' });
	expect(sent().wish).toBe('ainult supid');
});

it('needs a login, and says when the AI fails', async () => {
	expect((await ideas({}, null)).status).toBe(401);
	answers = [null];
	expect((await ideas({})).status).toBe(502);
	failure = 429;
	answers = [null];
	expect((await ideas({})).status).toBe(429);
});
