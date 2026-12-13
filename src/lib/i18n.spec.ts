import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ET } from './et';
import { readLang, translate } from './i18n';
import { TAGS_ET, tagKey } from './tags';

// The first text in t('…'), error('…') and new Invalid('…').
const CALL = /(?<![.\w])(?:t|error|Invalid)\(\s*(?:'((?:[^'\\\n]|\\.)*)'|"([^"\n]*)")/g;
const used = globSync(['src/**/*.{svelte,ts}', 'worker/**/*.ts'])
	.filter((f) => !f.endsWith('.spec.ts'))
	.flatMap((f) => [...readFileSync(f, 'utf8').matchAll(CALL)].map((m) => m[1] ?? m[2]));
const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();

describe('Estonian', () => {
	it('has every text the app and the Worker show', () => {
		expect(used.length).toBeGreaterThan(200);
		expect([...new Set(used)].filter((s) => !(s in ET) && !(s in TAGS_ET))).toEqual([]);
	});

	it('fills the same holes as the English', () => {
		for (const [en, et] of Object.entries(ET)) expect(holes(et), en).toEqual(holes(en));
	});
});

describe('translate', () => {
	it('is Estonian unless asked for English', () => {
		expect(readLang(null)).toBe('et');
		expect(readLang('*')).toBe('et');
		expect(readLang('en')).toBe('en');
	});

	it('fills in names, and translates the ones it knows', () => {
		const params = { field: 'Title', max: 200 };
		const text = '{field} is too long (max {max})';
		expect(translate('et', text, params)).toBe('Pealkiri: liiga pikk (kuni 200 märki)');
		expect(translate('en', text, params)).toBe('Title is too long (max 200)');
	});

	it('leaves unknown texts alone', () => {
		expect(translate('et', 'my own tag')).toBe('my own tag');
		expect(translate('et', 'constructor')).toBe('constructor');
	});
});

it('saves a tag in English whichever language it is typed in', () => {
	expect([' Ahi', 'oven', 'Jõulud'].map(tagKey)).toEqual(['oven', 'oven', 'jõulud']);
	// Two tags with one Estonian name could not be told apart.
	expect(new Set(Object.values(TAGS_ET)).size).toBe(Object.keys(TAGS_ET).length);
});
