// Kimi (Moonshot AI), with EZY's key: web search, and answers as JSON.
export interface KimiEnv {
	/** Secret: `wrangler secret put KIMI_API_KEY`. */
	KIMI_API_KEY?: string;
	/** Only set by the tests, to stand in for Kimi. */
	KIMI_URL?: string;
}

/** Moonshot retires its models after about a year, and the old name then answers 404. The ones to
 *  choose from: https://platform.kimi.ai/docs/models. Tried in January 2027: kimi-k3.2-flash writes
 *  broken Estonian; kimi-k3.1-pro, and kimi-k3 with high effort, often take over a minute. */
const MODEL = 'kimi-k3';

/** The account's limit: 3 answers a minute. */
export class KimiBusy extends Error {}

async function post<T>(env: KimiEnv, path: string, body: object, timeout: number): Promise<T> {
	const res = await fetch(`${env.KIMI_URL ?? 'https://api.moonshot.ai/v1'}${path}`, {
		method: 'POST',
		headers: { Authorization: `Bearer ${env.KIMI_API_KEY}`, 'Content-Type': 'application/json' },
		body: JSON.stringify(body),
		signal: AbortSignal.timeout(timeout)
	});
	if (res.status === 429) throw new KimiBusy(await res.text());
	if (!res.ok) throw new Error(`Kimi ${path} ${res.status}: ${await res.text()}`);
	return res.json();
}

/** Addresses of web pages, best first. Costs $0.005. */
export async function searchWeb(env: KimiEnv, query: string, limit: number): Promise<string[]> {
	const body = { text_query: query, limit, timeout_seconds: 15 };
	const r = await post<{ search_results: { url: string }[] }>(env, '/tools/search', body, 20_000);
	return r.search_results.map((s) => s.url);
}

/** schema: JSON schema of the answer. */
export async function askKimi(env: KimiEnv, system: string, user: string, schema: object) {
	const body = {
		model: MODEL,
		messages: [
			{ role: 'system', content: system },
			{ role: 'user', content: user }
		],
		response_format: { type: 'json_schema', json_schema: { name: 'answer', strict: true, schema } },
		reasoning_effort: 'low',
		max_tokens: 16_000 // its thinking counts too
	};
	type Answer = { choices: { message: { content: string } }[] };
	const r = await post<Answer>(env, '/chat/completions', body, 90_000);
	return JSON.parse(r.choices[0].message.content) as Record<string, unknown>;
}
