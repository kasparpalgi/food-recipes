// Sharing, on the real Worker: invitations, and what a member, a stranger and an ex-member see.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PASSWORD, startApi, type Api } from './test-api';

let api: Api;
let me: string, stranger: string, mari: string, id: number;
const call: Api['call'] = (...args) => api.call(...args);
const recipe = {
	title: 'Bigos',
	servings: 4,
	steps: 'Hauta.',
	ingredients: ['1 kg kapsast'],
	tags: ['stove'],
	// Private to my home: a public one anyone sees (visibility.spec.ts).
	visibility: 'homes'
};
const invite = (token: string, email: string) =>
	call('/api/household/invites', token, 'POST', { email });
const emails = async (token: string) =>
	((await call('/api/household', token)).body!.members as { email: string }[]).map((m) => m.email);
const idOf = async (email: string) =>
	(await api.db
		.prepare('SELECT id FROM users WHERE email = ?')
		.bind(email)
		.first<{ id: number }>())!.id;

beforeAll(async () => {
	api = await startApi();
	me = await api.signUp('me@example.com');
	stranger = await api.signUp('stranger@example.com');
	id = (await call('/api/recipes', me, 'POST', recipe)).body!.id as number;
}, 60_000);
afterAll(() => api.close());

describe('household', () => {
	it('invites by email; the link makes the account, once', async () => {
		expect((await invite(me, 'nonsense')).status).toBe(400);
		expect((await invite(me, 'Mari@example.com')).body).toMatchObject({
			invites: [{ email: 'mari@example.com' }]
		});
		const token = api.linkTo('mari@example.com')!;
		expect((await call('/api/household/invite', null, 'POST', { token })).body).toEqual({
			email: 'mari@example.com',
			from: 'me@example.com',
			home: 'me',
			known: false
		});
		// The address is the invited one, whatever is typed.
		const signUp = { token, email: 'else@example.com', password: PASSWORD };
		const { body } = await call('/api/auth/signup', null, 'POST', signUp);
		expect(body!.user).toMatchObject({ email: 'mari@example.com' });
		mari = body!.token as string;
		// Used up: now it only makes an account of the typed address, in a home of its own.
		expect((await call('/api/auth/signup', null, 'POST', signUp)).body!.user).toMatchObject({
			email: 'else@example.com'
		});
		expect(await emails(me)).toEqual(['me@example.com', 'mari@example.com']);
		expect((await invite(me, 'mari@example.com')).status).toBe(409);
	});

	it('writes the invitation in the language of the app it is sent from', async () => {
		const sender = await api.signUp('sender@example.com');
		const send = (email: string, lang?: string) =>
			call('/api/household/invites', sender, 'POST', { email }, { lang });
		await send('eesti@example.com');
		await send('english@example.com', 'en');
		const [et, en] = api.mails.slice(-2);
		expect(et.subject).toBe('sender@example.com jagab sinuga retsepte');
		expect(et.text).toMatch(/\/join#\w{64}\n/);
		expect(en.subject).toBe('sender@example.com shares recipes with you');
		expect(en.text).toMatch(/\/join\?lang=en#\w{64}\n/);
	});

	it('a member sees, rates, plans and shops my recipe; a stranger does not', async () => {
		expect((await call('/api/recipes', mari)).body).toMatchObject([
			{ title: 'Bigos', added_by: 'me@example.com' }
		]);
		expect((await call('/api/recipes', stranger)).body).toEqual([]);
		expect((await call('/api/tags', mari)).body).toEqual(['stove']);

		const day = { day: '2026-12-14', recipe: id };
		const list = { recipe: id };
		for (const [who, ok] of [
			[mari, true],
			[stranger, false]
		] as const) {
			const status = async (...a: Parameters<Api['call']>) => (await call(...a)).status < 300;
			expect(await status(`/api/recipes/${id}`, who)).toBe(ok);
			expect(await status(`/api/recipes/${id}/rating`, who, 'PUT', { stars: 5 })).toBe(ok);
			expect(await status('/api/plan', who, 'POST', day)).toBe(ok);
			expect(await status('/api/shopping', who, 'POST', list)).toBe(ok);
		}
	});

	it("shows each other's stars, and filters by mine or everyone's", async () => {
		await call(`/api/recipes/${id}/rating`, me, 'PUT', { stars: 2 });
		expect((await call(`/api/recipes/${id}`, me)).body).toMatchObject({
			stars: 2,
			added_by: null,
			others: [{ email: 'mari@example.com', stars: 5 }]
		});
		expect((await call('/api/recipes?stars=3', me)).body).toEqual([]);
		expect((await call('/api/recipes?stars=3&rated=average', me)).body).toMatchObject([
			{ stars: 2, average: 3.5 }
		]);
	});

	it("a member can't change or delete my recipe", async () => {
		expect((await call(`/api/recipes/${id}`, mari, 'PUT', recipe)).status).toBe(404);
		expect((await call(`/api/recipes/${id}`, mari, 'DELETE')).status).toBe(404);
	});

	it('an existing account joins with its own invitation only', async () => {
		await invite(me, 'stranger@example.com');
		const token = api.linkTo('stranger@example.com')!;
		const join = (who: string) => call('/api/household/join', who, 'POST', { token });
		expect((await join(mari)).status).toBe(403);
		expect((await join(stranger)).status).toBe(200);
		expect((await join(stranger)).status).toBe(404);
		expect(await emails(me)).toContain('stranger@example.com');
	});

	it('leaving ends it both ways, for sent invitations too', async () => {
		await invite(mari, 'back@example.com');
		const back = api.linkTo('back@example.com')!;
		const mariId = await idOf('mari@example.com');
		expect((await call(`/api/household/members/${mariId}`, mari, 'DELETE')).status).toBe(200);

		expect(await emails(mari)).toEqual(['mari@example.com']);
		expect(await emails(me)).toEqual(['me@example.com', 'stranger@example.com']);
		expect((await call(`/api/recipes/${id}`, mari)).status).toBe(404);
		const week = 'from=2026-12-14&to=2026-12-20';
		expect((await call(`/api/plan?${week}`, mari)).body).toEqual([]);
		expect((await call(`/api/recipes/${id}`, me)).body).toMatchObject({ others: [] });
		expect((await call('/api/household/invite', null, 'POST', { token: back })).status).toBe(404);
	});

	it("can't remove people or invitations of another home", async () => {
		await invite(me, 'waiting@example.com');
		const { invites } = (await call('/api/household', me)).body as { invites: { id: number }[] };
		await call(`/api/household/invites/${invites[0].id}`, mari, 'DELETE');
		await call(`/api/household/members/${await idOf('me@example.com')}`, mari, 'DELETE');
		expect((await call('/api/household', me)).body).toMatchObject({ invites });
		expect(await emails(me)).toContain('stranger@example.com');
		await call(`/api/household/invites/${invites[0].id}`, me, 'DELETE');
		const token = api.linkTo('waiting@example.com');
		expect((await call('/api/household/invite', null, 'POST', { token })).status).toBe(404);
	});

	it('needs a login', async () => {
		expect((await call('/api/household', null)).status).toBe(401);
		expect((await invite('nope', 'x@example.com')).status).toBe(401);
	});
});
