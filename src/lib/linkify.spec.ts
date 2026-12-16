import { expect, it } from 'vitest';
import { linkify } from './linkify';

it('finds the addresses in a text, without the punctuation after them', () => {
	expect(linkify('See https://valio.ee/a?b=1. Or (www.rimi.ee/x), done')).toEqual([
		{ text: 'See ' },
		{ text: 'https://valio.ee/a?b=1', href: 'https://valio.ee/a?b=1' },
		{ text: '. Or (' },
		{ text: 'www.rimi.ee/x', href: 'https://www.rimi.ee/x' },
		{ text: '), done' }
	]);
});

it('leaves a text without addresses as it is', () => {
	expect(linkify('Bake 20 min.\nServe.')).toEqual([{ text: 'Bake 20 min.\nServe.' }]);
	expect(linkify('')).toEqual([]);
	expect(linkify('javascript:alert(1) ftp://x.ee')).toEqual([
		{ text: 'javascript:alert(1) ftp://x.ee' }
	]);
});
