// Client for the Worker API. Web uses the same origin; Tauri has no origin of its own,
// so it calls the deployed Worker.
const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
export const API_BASE = isTauri ? 'https://food-recipes.food-1bb.workers.dev' : '';

export type Health = { ok: boolean; db: boolean };

export async function apiHealth(fetcher: typeof fetch = fetch): Promise<Health> {
	const res = await fetcher(`${API_BASE}/api/health`);
	if (!res.ok) throw new Error(`health ${res.status}`);
	return (await res.json()) as Health;
}
