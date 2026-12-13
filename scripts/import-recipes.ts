// One-off: puts the recipes from doc/recipes/ into your account. scripts/my-recipes.json
// holds them already split into fields (done by AI, checked by hand). Recipes whose title
// you already have are skipped, so running it twice adds nothing.
//
//   node scripts/import-recipes.ts     (set EMAIL and PASSWORD first, see api.ts)
import { readFileSync } from 'node:fs';
import type { RecipeDraft } from '../src/lib/recipes';
import { call, login, logout } from './api.ts';

type Entry = Omit<RecipeDraft, 'steps'> & { file: string; steps: string[] };

const file = new URL('my-recipes.json', import.meta.url);
const recipes = JSON.parse(readFileSync(file, 'utf8')) as Entry[];

await login();
const listed = await call<{ title: string; added_by: string | null }[]>('/api/recipes');
const have = new Set(listed.filter((r) => !r.added_by).map((r) => r.title));

for (const { file, steps, ...recipe } of recipes) {
	if (have.has(recipe.title)) {
		console.log(`skip  ${file} (already there)`);
		continue;
	}
	await call('/api/recipes', 'POST', { ...recipe, steps: steps.join('\n') });
	console.log(`added ${file}`);
}
await logout();
