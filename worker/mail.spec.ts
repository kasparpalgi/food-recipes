import { describe, expect, it } from 'vitest';
import { mailFor } from './mail';

const linkFrom = (url: string) => mailFor(new Request(url)).link('reset', 'abc');

describe('links in mail', () => {
	it('go to the live site by its own name, not the workers.dev one', () => {
		expect(linkFrom('https://food-recipes.food-1bb.workers.dev/api/auth/forgot')).toBe(
			'https://retsept.ezysmart.ee/reset#abc'
		);
	});

	it('go back to a local site', () => {
		expect(linkFrom('http://localhost:8787/api/auth/forgot')).toBe(
			'http://localhost:8787/reset#abc'
		);
	});
});
