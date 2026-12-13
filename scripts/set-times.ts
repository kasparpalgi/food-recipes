// One-off: adds the times and equipment tags proposed in recipe-times.json to your recipes.
// Shows each change and saves only those you answer "y" to. To correct a number, edit the JSON
// first. Recipes that already match are skipped, so you can stop and run it again.
//
//   node scripts/set-times.ts     (set EMAIL and PASSWORD first, see api.ts)
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import type { Ingredient, Recipe, RecipeSummary } from '../src/lib/recipes';
import { call, login, logout } from './api.ts';

type Proposal = {
	title: string;
	prep_min: number;
	cook_min: number;
	add?: string[];
	drop?: string[];
	why: string;
};

const file = new URL('recipe-times.json', import.meta.url);
const proposals = JSON.parse(readFileSync(file, 'utf8')) as Proposal[];
const line = (i: Ingredient) =>
	[i.amount, i.unit, i.food].filter(Boolean).join(' ') + (i.note ? ` (${i.note})` : '');
const show = (r: Pick<Recipe, 'prep_min' | 'cook_min' | 'tags'>) =>
	`prep ${r.prep_min ?? '–'}, cook ${r.cook_min ?? '–'}, ${r.tags.join(', ')}`;

await login();
const mine = (await call<RecipeSummary[]>('/api/recipes')).filter((r) => !r.added_by);
const rl = createInterface({ input: process.stdin, output: process.stdout });
let all = false;

for (const { title, prep_min, cook_min, add = [], drop = [], why } of proposals) {
	const found = mine.find((r) => r.title === title);
	if (!found) {
		console.log(`\n${title}: not in your account, skipped`);
		continue;
	}
	const tags = [...new Set([...found.tags, ...add])].filter((t) => !drop.includes(t)).sort();
	const next = { prep_min, cook_min, tags };
	if (show(next) === show(found)) continue;

	console.log(`\n${title}\n  now: ${show(found)}\n  new: ${show(next)}\n  why: ${why}`);
	const answer = all ? 'y' : (await rl.question('  Save? y / n / a = all the rest: ')).trim();
	all ||= answer === 'a';
	if (!all && answer !== 'y') continue;

	// PUT replaces the whole recipe, so send back everything else as it is.
	const path = `/api/recipes/${found.id}`;
	const before = await call<Recipe>(path);
	await call(path, 'PUT', { ...before, ...next, ingredients: before.ingredients.map(line) });
	console.log('  saved');
}
rl.close();
await logout();
