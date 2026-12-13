// For the specs: the real Worker on a fresh local D1 with the migrations applied.
import { mkdirSync } from 'node:fs';
import { createTestHarness, experimental_readRawConfig } from 'wrangler';

export type Api = Awaited<ReturnType<typeof startApi>>;

export async function startApi() {
	mkdirSync('build', { recursive: true }); // wrangler.jsonc serves assets from it
	// No AI binding: it has no local version, so it would need a Cloudflare login.
	const { rawConfig } = experimental_readRawConfig({ config: './wrangler.jsonc' });
	const server = createTestHarness({ workers: [{ config: { ...rawConfig, ai: undefined } }] });
	await server.listen();
	await server.getWorker().applyD1Migrations('DB');

	async function call(path: string, token: string | null, method = 'GET', body?: unknown) {
		const headers: Record<string, string> = { 'Content-Type': 'application/json' };
		if (token) headers.Authorization = `Bearer ${token}`;
		const res = await server.fetch(`http://localhost${path}`, {
			method,
			headers,
			body: body === undefined ? undefined : JSON.stringify(body)
		});
		const text = await res.text();
		return {
			status: res.status,
			body: text ? (JSON.parse(text) as Record<string, unknown>) : null
		};
	}

	const signUp = async (email: string) =>
		(await call('/api/auth/signup', null, 'POST', { email, password: 'long-enough-1' })).body!
			.token as string;

	return { call, signUp, close: () => server.close() };
}
