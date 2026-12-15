// Sign-up with Turnstile on: no account without an answer, unless an invitation proves the address.
import { afterAll, beforeAll, expect, it } from 'vitest';
import { PASSWORD, startApi, type Api } from './test-api';

let api: Api;
beforeAll(async () => {
	api = await startApi({ TURNSTILE_SITEKEY: 'site-key', TURNSTILE_SECRET: 'secret' });
}, 60_000);
afterAll(() => api.close());

it('gives the form its key, and refuses a sign-up with no answer', async () => {
	expect((await api.call('/api/auth/signup', null)).body).toEqual({
		open: true,
		captcha: 'site-key'
	});
	const bot = { email: 'bot@example.com', password: PASSWORD };
	expect((await api.call('/api/auth/signup', null, 'POST', bot)).status).toBe(400);
});

it('lets an invitation through without one', async () => {
	const me = await api.signUp('me@example.com');
	await api.call('/api/household/invites', me, 'POST', { email: 'mari@example.com' });
	const token = api.linkTo('mari@example.com');
	const mari = { token, password: PASSWORD };
	expect((await api.call('/api/auth/signup', null, 'POST', mari)).status).toBe(200);
});
