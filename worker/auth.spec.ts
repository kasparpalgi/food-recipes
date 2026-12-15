// Accounts, on the real Worker: who may sign up, the login limit, changing and resetting passwords.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { PASSWORD, startApi, type Api } from './test-api';

let api: Api;
beforeAll(async () => void (api = await startApi()), 60_000);
afterAll(() => api.close());

const post = (path: string, body: object, token: string | null = null) =>
	api.call(`/api/auth/${path}`, token, 'POST', body);
const works = async (token: string) => (await api.call('/api/auth/me', token)).status === 200;

describe('sign up', () => {
	it('is open to anyone, and says when nobody has an account yet', async () => {
		expect((await api.call('/api/auth/signup', null)).body).toEqual({ open: true, captcha: null });
		const first = { email: 'First@example.com', password: PASSWORD };
		expect((await post('signup', first)).body!.user).toMatchObject({ email: 'first@example.com' });
		expect((await api.call('/api/auth/signup', null)).body).toEqual({ open: false, captcha: null });
		expect((await post('signup', { email: 'b@example.com', password: PASSWORD })).status).toBe(200);
		expect((await post('signup', first)).status).toBe(409);
	});
});

describe('login limit', () => {
	it('refuses the 6th try after 5 wrong ones, even with the right password', async () => {
		await api.signUp('limit@example.com');
		for (let i = 0; i < 5; i++)
			expect((await api.logIn('limit@example.com', 'wrong')).status).toBe(401);
		expect((await api.logIn('Limit@example.com')).status).toBe(429);
		expect((await api.logIn('first@example.com')).status).toBe(200);
	});

	it('opens again 15 minutes after the 5th, however often you tried meanwhile', async () => {
		await api.db
			.prepare('UPDATE login_fails SET last_at = last_at - ?')
			.bind(15 * 60_000)
			.run();
		expect((await api.logIn('limit@example.com')).status).toBe(200);
	});

	it('counts wrong ones in a row: the right password starts again from zero', async () => {
		for (let round = 0; round < 2; round++) {
			for (let i = 0; i < 4; i++) await api.logIn('limit@example.com', 'wrong');
			expect((await api.logIn('limit@example.com')).status).toBe(200);
		}
	});

	it('holds when the guesses come at once, and for emails without an account', async () => {
		const tries = await Promise.all(Array.from({ length: 8 }, () => api.logIn('no@example.com')));
		expect(tries.filter((t) => t.status === 401)).toHaveLength(5);
		expect(tries.filter((t) => t.status === 429)).toHaveLength(3);
	});
});

describe('change password', () => {
	it('needs the current one and logs out every other device', async () => {
		const here = await api.signUp('change@example.com');
		const other = (await api.logIn('change@example.com')).body!.token as string;
		const change = (current: string, password: string) =>
			post('password', { current, password }, here);
		expect((await change('wrong', 'new-password-1')).status).toBe(400);
		expect((await change(PASSWORD, 'short')).status).toBe(400);
		const { status, body } = await change(PASSWORD, 'new-password-1');
		expect(status).toBe(200);
		expect(await works(body!.token as string)).toBe(true);
		expect(await works(other)).toBe(false);
		expect((await api.logIn('change@example.com')).status).toBe(401);
		expect((await api.logIn('change@example.com', 'new-password-1')).status).toBe(200);
	});
});

describe('forgotten password', () => {
	const email = 'forgot@example.com';
	const ask = async () => {
		const before = api.mails.length;
		expect((await post('forgot', { email })).status).toBe(204);
		await vi.waitFor(() => expect(api.mails.length).toBe(before + 1));
		return api.linkTo(email)!;
	};
	const reset = (token: string, password = 'new-password-2') => post('reset', { token, password });

	it('sets a new password once, logs out every device and lifts the login limit', async () => {
		const old = await api.signUp(email);
		for (let i = 0; i < 6; i++) await api.logIn(email, 'wrong');
		const token = await ask();
		expect((await reset(token, 'short')).status).toBe(400); // doesn't use the link up
		expect((await reset(token)).status).toBe(200);
		expect((await reset(token, 'new-password-3')).status).toBe(400);
		expect(await works(old)).toBe(false);
		expect((await api.logIn(email, 'new-password-2')).status).toBe(200);
	});

	it('expires after an hour', async () => {
		const token = await ask();
		const { expires_at } = (await api.db
			.prepare('SELECT expires_at FROM resets')
			.first<{ expires_at: number }>())!;
		expect(Math.abs(expires_at - Date.now() - 3_600_000)).toBeLessThan(30_000);
		await api.db.prepare('UPDATE resets SET expires_at = expires_at - 3600000').run();
		expect((await reset(token)).status).toBe(400);
	});

	it('answers the same for an unknown email, and sends at most 3 open links', async () => {
		await ask();
		await ask();
		await ask();
		const sent = api.mails.length;
		expect((await post('forgot', { email })).status).toBe(204);
		expect((await post('forgot', { email: 'nobody@example.com' })).status).toBe(204);
		await new Promise((r) => setTimeout(r, 300));
		expect(api.mails.length).toBe(sent);
	});
});
