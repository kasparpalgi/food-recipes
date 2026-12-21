import { describe, expect, it } from 'vitest';
import type { ListedRecipe } from './recipes';
import { readSort, sortRecipes } from './sort';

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
const list = [
	r(1, { stars: 3, average: 5, prep_min: 30, last_cooked: '2026-12-01' }),
	r(2, { stars: 5, average: 2 }),
	r(3, { cook_min: 10, last_cooked: '2026-11-01' })
];

describe('sort', () => {
	it('reads the URL, random when left out or junk', () => {
		expect(readSort(new URLSearchParams('sort=new'))).toBe('new');
		expect(readSort(new URLSearchParams('sort=x'))).toBe('random');
	});

	it('orders by each key, missing last, never made first', () => {
		expect(ids(sortRecipes(list, 'title', false))).toEqual([1, 2, 3]);
		expect(ids(sortRecipes(list, 'new', false))).toEqual([3, 2, 1]);
		expect(ids(sortRecipes(list, 'stars', false))).toEqual([2, 1, 3]);
		expect(ids(sortRecipes(list, 'stars', true))).toEqual([1, 2, 3]);
		expect(ids(sortRecipes(list, 'quick', false))).toEqual([3, 1, 2]);
		expect(ids(sortRecipes(list, 'idle', false))).toEqual([2, 3, 1]);
	});

	it('shuffles the same way for one seed', () => {
		const many = Array.from({ length: 20 }, (_, i) => r(i + 1));
		const a = ids(sortRecipes(many, 'random', false, 7));
		expect(ids(sortRecipes(many, 'random', false, 7))).toEqual(a);
		expect(ids(sortRecipes(many, 'random', false, 8))).not.toEqual(a);
		expect([...a].sort((x, y) => x - y)).toEqual(ids(many));
	});
});
