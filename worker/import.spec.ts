import { describe, expect, it } from 'vitest';
import { recipeFromAi } from './ai-recipe';
import { decodePage, ogImage, textLines } from './html';
import { isoMinutes, recipeFromJsonLd } from './jsonld';

const page = (data: unknown) =>
	`<html><script type="application/ld+json">${JSON.stringify(data)}</script></html>`;

const soup = {
	'@context': 'https://schema.org/',
	'@type': 'Recipe',
	name: 'Hernesupp suitsukondiga',
	description: 'Hernesupp suitsukondiga',
	image: ['https://example.com/a.jpg', 'https://example.com/b.jpg'],
	totalTime: 'PT90M',
	recipeYield: 4,
	recipeIngredient: ['300 g Herned', '4 pakk (-i) Riisinuudlid'],
	recipeInstructions: ['Leota herneid.', 'Keeda.']
};

describe('recipeFromJsonLd', () => {
	it('reads a rimi.ee recipe: total time only, steps as texts', () => {
		expect(recipeFromJsonLd(page(soup))).toMatchObject({
			title: 'Hernesupp suitsukondiga',
			description: '',
			servings: 4,
			prep_min: null,
			cook_min: 90,
			image_url: 'https://example.com/a.jpg',
			ingredients: ['300 g Herned', '4 pakk Riisinuudlid'],
			steps: 'Leota herneid.\nKeeda.'
		});
	});

	it('finds it in @graph, with sections, HTML and entities', () => {
		const r = {
			...soup,
			'@type': ['Recipe', 'NewsArticle'],
			name: 'Father&#039;s kebab',
			prepTime: 'PT1H0M',
			cookTime: 'PT32M',
			recipeYield: ['8', '4 breads'],
			image: { '@type': 'ImageObject', url: '/c.jpg' },
			recipeInstructions: [
				{
					'@type': 'HowToSection',
					name: 'Dough',
					itemListElement: [
						{ '@type': 'HowToStep', name: 'Step 1', text: '<p>Mix &amp; rest.</p>' }
					]
				},
				{ '@type': 'HowToStep', text: 'Bake.' }
			]
		};
		expect(recipeFromJsonLd(page({ '@graph': [{ '@type': 'WebPage' }, r] }))).toMatchObject({
			title: "Father's kebab",
			servings: 8,
			prep_min: 60,
			cook_min: 32,
			image_url: '/c.jpg',
			steps: 'Mix & rest.\nBake.'
		});
	});

	it('gives null without a full recipe', () => {
		expect(recipeFromJsonLd(page({ '@type': 'Article', name: 'News' }))).toBeNull();
		expect(recipeFromJsonLd(page({ ...soup, recipeInstructions: [] }))).toBeNull();
		expect(recipeFromJsonLd('<script type="application/ld+json">{oops</script>')).toBeNull();
	});

	it('reads durations', () => {
		expect(['PT1H30M', 'P0DT0H45M', 'P1DT2H', 'PT', 'PT0M', '', null].map(isoMinutes)).toEqual([
			90,
			45,
			1560,
			null,
			null,
			null,
			null
		]);
	});
});

describe('html', () => {
	it('gives readable lines without scripts and menus', () => {
		expect(
			textLines(
				'<nav>Menu</nav><script>x()</script><p>500&nbsp;g <b>jahu</b></p><li>1&frac12; tl</li>'
			)
		).toEqual(['500 g jahu', '1½ tl']);
	});

	it('decodes a page that is not UTF-8', () => {
		const bytes = new Uint8Array([0x6b, 0xfc, 0x70, 0x73]).buffer;
		expect(decodePage(bytes, 'text/html; charset=iso-8859-1')).toBe('küps');
	});

	it('finds the share picture', () => {
		expect(ogImage('<meta content="/a.jpg?x=1&amp;y=2" property="og:image" />')).toBe(
			'/a.jpg?x=1&y=2'
		);
		expect(ogImage('<p>none</p>')).toBeNull();
	});
});

describe('recipeFromAi', () => {
	const html = `<p>${'Hapukurk. 1 kg kurke, 50 g soola. Pane purki ja oota. '.repeat(3)}</p>`;
	const answer = {
		is_recipe: true,
		title: 'Hapukurk',
		description: '',
		servings: null,
		prep_min: 0,
		cook_min: null,
		ingredients: ['1 kg kurke', '50 g soola'],
		steps: ['Pane purki.', 'Oota.'],
		notes: ''
	};
	const ai = (a: object) => ({
		run: () => Promise.resolve({ choices: [{ message: { content: JSON.stringify(a) } }] })
	});

	it('turns the answer into a draft', async () => {
		expect(await recipeFromAi(ai(answer), html)).toMatchObject({
			title: 'Hapukurk',
			prep_min: null,
			ingredients: ['1 kg kurke', '50 g soola'],
			steps: 'Pane purki.\nOota.'
		});
	});

	it('gives null when the page is not a recipe', async () => {
		expect(await recipeFromAi(ai({ ...answer, is_recipe: false }), html)).toBeNull();
		expect(await recipeFromAi(ai({ ...answer, ingredients: [] }), html)).toBeNull();
	});
});
