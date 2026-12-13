import { describe, expect, it } from 'vitest';
import { apiHealth } from './api';

describe('apiHealth', () => {
	it('reads the health JSON', async () => {
		const fake = (() => Promise.resolve(Response.json({ ok: true, db: true }))) as typeof fetch;
		expect(await apiHealth(fake)).toEqual({ ok: true, db: true });
	});

	it('throws on a non-2xx answer', async () => {
		const fake = (() => Promise.resolve(new Response('', { status: 500 }))) as typeof fetch;
		await expect(apiHealth(fake)).rejects.toThrow('health 500');
	});
});
