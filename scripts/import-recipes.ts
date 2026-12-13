// One-off: puts the recipes from doc/recipes/ into your account. scripts/my-recipes.json
// holds them already split into fields (done by AI, checked by hand). Recipes whose title
// you already have are skipped, so running it twice adds nothing.
//
//   read -rp 'Email: ' EMAIL; read -rsp 'Password: ' PASSWORD; export EMAIL PASSWORD
//   node scripts/import-recipes.ts
//
// API=http://localhost:8787 sends them to a local Worker instead of the live one.
import { readFileSync } from 'node:fs';
import type { RecipeDraft } from '../src/lib/recipes';

type Entry = Omit<RecipeDraft, 'steps'> & { file: string; steps: string[] };

const API = process.env.API ?? 'https://food-recipes.food-1bb.workers.dev';
const file = new URL('my-recipes.json', import.meta.url);
const recipes = JSON.parse(readFileSync(file, 'utf8')) as Entry[];

async function call<T>(path: string, token: string, method = 'GET', body?: object): Promise<T> {
	const res = await fetch(API + path, {
		method,
		headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
		body: body && JSON.stringify(body)
	});
	const data = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
	if (!res.ok) throw new Error(`${method} ${path}: ${data?.error ?? res.status}`);
	return data as T;
}

const { token } = await call<{ token: string }>('/api/auth/login', '', 'POST', {
	email: process.env.EMAIL,
	password: process.env.PASSWORD
});
const have = new Set((await call<{ title: string }[]>('/api/recipes', token)).map((r) => r.title));

for (const { file, steps, ...recipe } of recipes) {
	if (have.has(recipe.title)) {
		console.log(`skip  ${file} (already there)`);
		continue;
	}
	await call('/api/recipes', token, 'POST', { ...recipe, steps: steps.join('\n') });
	console.log(`added ${file}`);
}
await call('/api/auth/logout', token, 'POST');
