// The one server: serves the SvelteKit build (wrangler.jsonc `assets`) and /api/* with D1.
interface Env {
	DB: D1Database;
	ASSETS: Fetcher;
}

export default {
	async fetch(req: Request, env: Env): Promise<Response> {
		const { pathname } = new URL(req.url);
		if (pathname === '/api/health') {
			const db = await env.DB.prepare('SELECT 1 AS one')
				.first<{ one: number }>()
				.then((r) => r?.one === 1)
				.catch(() => false);
			return Response.json({ ok: true, db }, { headers: { 'Access-Control-Allow-Origin': '*' } });
		}
		if (pathname.startsWith('/api/')) return new Response('Not found', { status: 404 });
		return env.ASSETS.fetch(req);
	}
} satisfies ExportedHandler<Env>;
