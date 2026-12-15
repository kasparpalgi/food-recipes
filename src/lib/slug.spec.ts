import { describe, expect, it } from 'vitest';
import { idOf, recipeParam, slugOf } from './slug';

describe('recipe addresses', () => {
	it('keeps latin letters and numbers, without accents', () => {
		expect(slugOf('Kõrvitsa-püree!')).toBe('korvitsa-puree');
		expect(slugOf('  Šokolaadi  ja ŽELEE 2x ')).toBe('sokolaadi-ja-zelee-2x');
	});

	it('is the number alone when no word is left', () => {
		expect(recipeParam({ id: 7, title: 'Борщ' })).toBe('7');
		expect(recipeParam({ id: 12, title: 'Kukeseenekaste' })).toBe('12-kukeseenekaste');
	});

	it('reads the number back, with or without the words', () => {
		expect(idOf('12-kukeseenekaste')).toBe(12);
		expect(idOf('12')).toBe(12);
	});

	it('stays short', () => {
		expect(slugOf('a '.repeat(100)).length).toBeLessThanOrEqual(60);
		expect(slugOf('a '.repeat(100))).not.toMatch(/-$/);
	});
});
