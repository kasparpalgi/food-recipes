import { describe, expect, it } from 'vitest';
import { bestOfEach } from './best';
import type { ListedRecipe } from './recipes';

const r = (id: number, category: string, stars: number | null, average: number | null = null) =>
	({ id, category, stars, average }) as ListedRecipe;

describe('bestOfEach', () => {
	const list = [r(1, 'Supid', 3, 5), r(2, '', 4), r(3, 'Kukeseened', null), r(4, 'supid', 4, 2)];

	it('picks the best of each category, uncategorised last', () => {
		expect(bestOfEach(list, false).map((g) => [g.category, g.best.id, g.count])).toEqual([
			['Kukeseened', 3, 1],
			['Supid', 4, 2],
			['', 2, 1]
		]);
	});

	it("ranks by the home's average when asked", () => {
		expect(bestOfEach(list, true).find((g) => g.category === 'Supid')?.best.id).toBe(1);
	});
});
