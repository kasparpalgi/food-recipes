import { describe, expect, it } from 'vitest';
import { COUNTRIES, countryName, findCountries, flagOf, flagsIn, toggleFlag } from './flags';

it('reads the flags in a title, also two side by side', () => {
	expect(flagsIn('Ajabsandal (ühepajatoit 🇦🇲)')).toEqual(['am']);
	expect(flagsIn('Khinkali 🇦🇲🇬🇪')).toEqual(['am', 'ge']);
	expect(flagsIn('Pickles 🥒')).toEqual([]);
	expect(COUNTRIES.map((c) => flagsIn(flagOf(c))[0])).toEqual(COUNTRIES);
});

it('puts a flag at the end of a title and takes it out again', () => {
	expect(toggleFlag('Dolma', 'am')).toBe('Dolma 🇦🇲');
	expect(toggleFlag('Dolma 🇦🇲', 'am')).toBe('Dolma');
	expect(toggleFlag('Ajabsandal (ühepajatoit 🇦🇲)', 'am')).toBe('Ajabsandal (ühepajatoit)');
	expect(toggleFlag('', 'ee')).toBe('🇪🇪');
});

describe('findCountries', () => {
	const find = (typed: string, lang: 'et' | 'en' = 'et') => findCountries(COUNTRIES, typed, lang);

	it('finds by the first letters, in either language', () => {
		expect(find('arm')).toEqual(['am']);
		expect(find('Hisp')).toEqual(['es']);
		expect(find('spai')).toEqual(['es']);
		expect(find('sve')).toEqual(['ch']);
		expect(find('kanaari')).toEqual(['ic']);
		expect(find('usa')).toEqual(['us', 'vi']);
		expect(find('ingl')).toEqual(['gb']);
	});

	it('puts names that start so before later words', () => {
		const found = find('saa', 'et');
		expect(countryName(found[0], 'et')).toMatch(/^Saa/);
		expect(found.length).toBeGreaterThan(1);
		expect(find('xyz')).toEqual([]);
	});
});
