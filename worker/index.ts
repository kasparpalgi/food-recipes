// The one server: serves the SvelteKit build (wrangler.jsonc `assets`) and /api/* with D1.
import { handleFill, type FillEnv } from './ai-fill';
import type { AiRunner } from './ai-recipe';
import { handleAuth, type AuthEnv } from './auth';
import { handleDaily } from './daily';
import { handleHousehold } from './household';
import { handleIdeas } from './ideas';
import { handleImages, serveImage, type ImageEnv } from './images';
import { handleImport } from './import';
import { handlePantry } from './pantry';
import { handlePlan } from './plan';
import { handlePrices } from './prices';
import { homePage, recipePage, sitemap } from './public';
import { SITE } from '../src/lib/brand';
import { handleRecipes } from './recipes';
import { handleShopping } from './shopping';
import { handleShowcase } from './showcase';
import { handleSuggest } from './suggest';
import { handleTranslation } from './translations';

interface Env extends AuthEnv, ImageEnv, FillEnv {
	AI: AiRunner;
	ASSETS: Fetcher;
}

// Tauri has no origin of its own and calls this Worker cross-origin. Auth is a bearer
// token, not a cookie, so allowing any origin exposes nothing.
const CORS = {
	'Access-Control-Allow-Origin': '*',
	'Access-Control-Allow-Headers': 'Authorization, Content-Type, Accept-Language, X-Home',
	'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
};

async function api(
	req: Request,
	env: Env,
	ctx: ExecutionContext,
	pathname: string
): Promise<Response> {
	if (pathname === '/api/health') {
		const db = await env.DB.prepare('SELECT 1 AS one')
			.first<{ one: number }>()
			.then((r) => r?.one === 1)
			.catch(() => false);
		return Response.json({ ok: true, db });
	}
	if (pathname === '/api/showcase' && req.method === 'GET') return handleShowcase(env.DB);
	if (pathname === '/api/daily' && req.method === 'GET') return handleDaily(env.DB);
	const auth = pathname.match(/^\/api\/auth\/(\w+)$/);
	if (auth) return handleAuth(req, env, ctx, auth[1]);
	if (pathname.startsWith('/api/household')) return handleHousehold(req, env, pathname);
	if (pathname === '/api/import') return handleImport(req, env.DB, env.AI);
	if (pathname === '/api/ai-fill') return handleFill(req, env);
	if (pathname === '/api/suggest') return handleSuggest(req, env);
	if (pathname === '/api/ideas') return handleIdeas(req, env);
	const image = pathname.match(/^\/api\/images\/(\w{64}\.jpg)$/);
	if (image) return serveImage(req, env, image[1]);
	const translation = pathname.match(/^\/api\/recipes\/(\d+)\/translation$/);
	if (translation) return handleTranslation(req, env, Number(translation[1]));
	const images = pathname.match(/^\/api\/recipes\/(\d+)\/images(?:\/(\d+))?$/);
	if (images)
		return handleImages(req, env, Number(images[1]), images[2] ? Number(images[2]) : null);
	if (['/api/tags', '/api/categories'].includes(pathname) || pathname.startsWith('/api/recipes'))
		return handleRecipes(req, env, pathname);
	if (pathname.startsWith('/api/pantry')) return handlePantry(req, env.DB, pathname);
	if (pathname === '/api/prices') return handlePrices(req, env.DB);
	if (pathname.startsWith('/api/shopping')) return handleShopping(req, env.DB, pathname);
	if (pathname.startsWith('/api/plan')) return handlePlan(req, env.DB, pathname);
	return new Response('Not found', { status: 404 });
}

export default {
	async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
		const url = new URL(req.url);
		const { pathname } = url;
		// One address per page for search engines: plain http on the live site moves to https.
		if (url.protocol === 'http:' && `https://${url.host}` === SITE && req.method === 'GET')
			return Response.redirect(`${SITE}${pathname}${url.search}`, 301);
		const page = pathname.match(/^\/recipes\/(\d+)(?:-[\w-]*)?\/?$/);
		if (page && req.method === 'GET') return recipePage(req, env, Number(page[1]));
		if (pathname === '/' && req.method === 'GET') return homePage(req, env);
		if (pathname === '/sitemap.xml') return sitemap(env.DB);
		if (!pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
		if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
		const res = await api(req, env, ctx, pathname);
		const out = new Response(res.body, res);
		for (const [k, v] of Object.entries(CORS)) out.headers.set(k, v);
		return out;
	}
} satisfies ExportedHandler<Env>;
