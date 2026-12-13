import { describe, expect, it } from 'vitest';
import { api, apiHealth } from './api';

describe('api', () => {
	it('reads the health JSON', async () => {
		const fake = (() => Promise.resolve(Response.json({ ok: true, db: true }))) as typeof fetch;
		expect(await apiHealth(fake)).toEqual({ ok: true, db: true });
	});

	it("throws the server's error message in Estonian, with the status", async () => {
		const fake = (() =>
			Promise.resolve(
				Response.json(
					{ error: 'This invitation is for {email}', params: { email: 'a@b.ee' } },
					{ status: 403 }
				)
			)) as typeof fetch;
		await expect(api('/api/auth/login', {}, fake)).rejects.toMatchObject({
			message: 'See kutse on aadressile a@b.ee',
			status: 403
		});
	});

	it('falls back to path and status when the body is not JSON', async () => {
		const fake = (() => Promise.resolve(new Response('', { status: 500 }))) as typeof fetch;
		await expect(apiHealth(fake)).rejects.toThrow('/api/health 500');
	});
});
