// POST /api/import { url }: reads the recipe on a web page and returns it for the edit form, in
// metric (metric: true when it had to be changed). Saves nothing.
import { recipeFromAi, type AiRunner } from './ai-recipe';
import { currentUser } from './auth';
import { decodePage } from './html';
import { error, json } from './http';
import { recipeFromJsonLd } from './jsonld';
import { metricDraft } from './metric';

const MAX_BYTES = 5_000_000;

/** The page, or the refusal to send back when it can't be read. */
export async function fetchPage(
	url: string,
	timeout = 15_000
): Promise<{ html: string; url: string } | Response> {
	try {
		const res = await fetch(url, {
			headers: { 'User-Agent': 'Mozilla/5.0 (compatible; food-recipes/1.0)', Accept: 'text/html' },
			signal: AbortSignal.timeout(timeout)
		});
		if (!res.ok)
			return error('That site would not show the page (error {status})', 422, {
				status: res.status
			});
		const type = res.headers.get('Content-Type') ?? '';
		if (!/html/i.test(type)) return error('That link is not a web page', 422);
		const bytes = await res.arrayBuffer();
		if (bytes.byteLength > MAX_BYTES) return error('That page is too big to read', 422);
		return { html: decodePage(bytes, type), url: res.url || url };
	} catch {
		return error('Could not open that link', 422);
	}
}

export function absolute(src: string | null, base: string): string | null {
	return src && URL.canParse(src, base) ? new URL(src, base).href : null;
}

export async function handleImport(req: Request, db: D1Database, ai: AiRunner) {
	if (req.method !== 'POST') return error('Not found', 404);
	if (!(await currentUser(req, db))) return error('Not logged in', 401);
	const body = (await req.json().catch(() => null)) as { url?: unknown } | null;
	const url = typeof body?.url === 'string' ? body.url.trim() : '';
	if (!/^https?:\/\//i.test(url) || !URL.canParse(url))
		return error('Paste a full link, starting with https://', 400);

	const page = await fetchPage(url);
	if (page instanceof Response) return page;

	let draft = recipeFromJsonLd(page.html);
	const by = draft ? 'page' : 'ai';
	try {
		draft ??= await recipeFromAi(ai, page.html);
	} catch (e) {
		console.error('AI import failed', e);
		return error('The AI could not read that page just now. Try again later.', 502);
	}
	if (!draft) return error('No recipe found on that page', 422);
	const image_url = absolute(draft.image_url, page.url);
	const recipe = metricDraft(draft);
	return json({
		by,
		metric: recipe !== draft,
		recipe: { ...recipe, links: [{ url: page.url, comment: '' }], image_url }
	});
}
