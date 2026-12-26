import { describe, expect, it } from 'vitest';
import { activeCount, cycleTag, readFilters, writeFilters } from './filters';

const read = (q: string) => readFilters(new URLSearchParams(q));

describe('filters in the URL', () => {
	it('round-trips through the query string', () => {
		const q =
			'q=seen&category=Kukeseened&prep=15&total=45&stars=4&idle=30&rated=nobody&all=1&best=1&sort=newest&tag=easy&not=oven&flag=am&flag=ge';
		expect(writeFilters(read(q))).toBe(q);
		expect(activeCount(read(q))).toBe(8);
	});

	it('drops junk and clamps', () => {
		expect(
			read('rated=me&sort=up&prep=abc&total=-5&stars=9&idle=1.5&tag=%20&tag=Easy&tag=easy&flag=x')
		).toEqual({
			q: '',
			category: '',
			prep: null,
			total: null,
			tags: ['easy'],
			not: [],
			flags: [],
			stars: 5,
			rated: 'mine',
			all: false,
			idle: null,
			best: false,
			sort: 'random'
		});
		expect(writeFilters(read(''))).toBe('');
	});

	it('cycles a tag chip: off, must have, must not have, off', () => {
		const off = read('');
		const have = cycleTag(off, 'oven');
		const not = cycleTag(have, 'oven');
		expect([have.tags, have.not]).toEqual([['oven'], []]);
		expect([not.tags, not.not]).toEqual([[], ['oven']]);
		expect(cycleTag(not, 'oven')).toEqual(off);
	});
});
