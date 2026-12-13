// For the specs: the real Worker on a fresh local D1 with the migrations applied.
import { mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createTestHarness, experimental_readRawConfig } from 'wrangler';
import { hashPassword, newToken } from './crypto';

export type Api = Awaited<ReturnType<typeof startApi>>;

export type Mail = { to: string[]; subject: string; text: string };
export const PASSWORD = 'long-enough-1';

/** vars: e.g. the address of a stand-in for Kimi. */
export async function startApi(vars: Record<string, string> = {}) {
	// Stands in for Resend.
	const mails: Mail[] = [];
	const resend = createServer((req, res) => {
		let body = '';
		req.on('data', (chunk) => (body += chunk));
		req.on('end', () => {
			mails.push(JSON.parse(body) as Mail);
			res.end('{}');
		});
	});
	await new Promise<void>((ready) => resend.listen(0, '127.0.0.1', ready));
	const MAIL_URL = `http://127.0.0.1:${(resend.address() as AddressInfo).port}`;

	mkdirSync('build', { recursive: true }); // wrangler.jsonc serves assets from it
	// No AI binding: it has no local version, so it would need a Cloudflare login.
	const { rawConfig } = experimental_readRawConfig({ config: './wrangler.jsonc' });
	const server = createTestHarness({
		workers: [{ config: { ...rawConfig, ai: undefined, vars: { MAIL_URL, ...vars } } }]
	});
	await server.listen();
	const worker = server.getWorker<{ DB: D1Database; IMAGES: R2Bucket }>();
	await worker.applyD1Migrations('DB');
	const { DB: db, IMAGES: images } = await worker.getEnv();

	/** lang: what the app sends for the language it is in. */
	async function call(
		path: string,
		token: string | null,
		method = 'GET',
		body?: unknown,
		lang = 'et'
	) {
		const headers: Record<string, string> = {
			'Content-Type': 'application/json',
			'Accept-Language': lang
		};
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

	/** Sends a file as it is, and reads one back. */
	const upload = (path: string, token: string | null, bytes: Uint8Array<ArrayBuffer>) =>
		server.fetch(`http://localhost${path}`, {
			method: 'POST',
			headers: { 'Content-Type': 'image/jpeg', Authorization: `Bearer ${token}` },
			body: bytes
		});
	const download = (path: string) => server.fetch(`http://localhost${path}`);

	const logIn = (email: string, password = PASSWORD) =>
		call('/api/auth/login', null, 'POST', { email, password });

	/** A new account in a household of its own; signing up over the API takes an invitation. */
	async function signUp(email: string) {
		await db
			.prepare('INSERT INTO users (email, pass_hash, household) VALUES (?, ?, ?)')
			.bind(email, await hashPassword(PASSWORD), newToken())
			.run();
		return (await logIn(email)).body!.token as string;
	}

	/** The token in the newest link mailed to someone. */
	const linkTo = (email: string) =>
		mails
			.filter((m) => m.to[0] === email)
			.at(-1)
			?.text.match(/#(\w{64})/)?.[1];

	async function close() {
		resend.close();
		await server.close();
	}
	return { call, upload, download, db, images, logIn, signUp, mails, linkTo, close };
}
