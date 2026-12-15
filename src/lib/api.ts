// Client for the Worker API. Web uses the same origin; Tauri has no origin of its own,
// so it calls the deployed Worker.
import { openedHome } from './home';
import { lang, t } from './lang.svelte';

export const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
export const API_BASE = isTauri ? 'https://food-recipes.food-1bb.workers.dev' : '';

export type Health = { ok: boolean; db: boolean };
export type User = { id: number; email: string };

const TOKEN_KEY = 'session';
export const token = {
	get: () => (typeof localStorage === 'undefined' ? null : localStorage.getItem(TOKEN_KEY)),
	set: (t: string | null) =>
		t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY)
};

/** fetch() against the Worker with the session token. Throws the server's error message, translated. */
export async function api<T>(path: string, init: RequestInit = {}, fetcher = fetch): Promise<T> {
	const headers = new Headers(init.headers);
	const session = token.get();
	if (session) headers.set('Authorization', `Bearer ${session}`);
	const home = openedHome.get();
	if (home) headers.set('X-Home', home);
	headers.set('Accept-Language', lang.now); // the language of the emails it sends
	if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
	const res = await fetcher(`${API_BASE}${path}`, { ...init, headers });
	if (!res.ok) {
		const body = (await res.json().catch(() => null)) as {
			error?: string;
			params?: Record<string, unknown>;
		} | null;
		const message = body?.error ? t(body.error, body.params) : `${path} ${res.status}`;
		throw Object.assign(new Error(message), { status: res.status });
	}
	return (res.status === 204 ? null : await res.json()) as T;
}

export const apiHealth = (fetcher: typeof fetch = fetch) => api<Health>('/api/health', {}, fetcher);
