import { describe, expect, it, vi } from 'vitest';
import type { ListedRecipe } from './recipes';
import { sortRecipes } from './sort';

const r = (id: number, more: Partial<ListedRecipe> = {}) =>
	({
		id,
		stars: null,
		average: null,
		prep_min: null,
		cook_min: null,
		last_cooked: null,
		...more
	}) as ListedRecipe;
const ids = (l: ListedRecipe[]) => l.map((x) => x.id);

describe('sortRecipes', () => {
	// By title, as the Worker sends it.
	const list = [
		r(2, { stars: 3, average: 5, prep_min: 10, cook_min: 30, last_cooked: '2026-12-01' }),
		r(4),
		r(1, { stars: 5, average: 4, prep_min: 15, last_cooked: '2026-03-01' }),
		r(3, { stars: 3, cook_min: 20 })
	];

	it('puts each order right, ties and unknowns by title', () => {
		expect(ids(sortRecipes(list, 'title', false))).toEqual([2, 4, 1, 3]);
		expect(ids(sortRecipes(list, 'newest', false))).toEqual([4, 3, 2, 1]);
		expect(ids(sortRecipes(list, 'stars', false))).toEqual([1, 2, 3, 4]);
		expect(ids(sortRecipes(list, 'stars', true))).toEqual([2, 1, 4, 3]);
		expect(ids(sortRecipes(list, 'quick', false))).toEqual([1, 3, 2, 4]);
		expect(ids(sortRecipes(list, 'idle', false))).toEqual([4, 3, 1, 2]);
	});

	it('random: the same while the app is open, another the next time', async () => {
		const many = Array.from({ length: 50 }, (_, n) => r(n + 1));
		const first = ids(sortRecipes(many, 'random', false));
		expect([...first].sort((a, b) => a - b)).toEqual(ids(many));
		expect(ids(sortRecipes(many, 'random', false))).toEqual(first);
		// Filtering leaves the rest in the same order.
		const odd = many.filter((x) => x.id % 2);
		expect(ids(sortRecipes(odd, 'random', false))).toEqual(first.filter((id) => id % 2));

		vi.resetModules();
		const reopened = await import('./sort');
		expect(ids(reopened.sortRecipes(many, 'random', false))).not.toEqual(first);
	});
});
