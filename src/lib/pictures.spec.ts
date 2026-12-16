import { expect, it } from 'vitest';
import { blank, linksOf, picturesOf, stepPicsOf } from './pictures';

it("lists a step's pictures, and the recipe's own with its first link", () => {
	const r = {
		image_url: 'https://a.ee/cover.jpg',
		images: [
			{ id: 1, key: 'own.jpg', step: null },
			{ id: 2, key: 'two.jpg', step: 1 }
		],
		pictures: [
			{ url: 'https://a.ee/more.jpg', step: null },
			{ url: 'https://a.ee/step.jpg', step: 1 }
		]
	};
	expect(picturesOf(r, null)).toEqual([
		expect.stringMatching(/\/api\/images\/own\.jpg$/),
		'https://a.ee/cover.jpg',
		'https://a.ee/more.jpg'
	]);
	expect(picturesOf(r, 1)).toEqual([
		expect.stringMatching(/\/api\/images\/two\.jpg$/),
		'https://a.ee/step.jpg'
	]);
	expect(picturesOf(r, 0)).toEqual([]);
});

it('reads step links into the form and writes them back, dropping gone steps', () => {
	const steps = stepPicsOf([
		{ url: 'https://a.ee/1.jpg', step: 1 },
		{ url: 'https://a.ee/1b.jpg', step: 1 },
		{ url: 'https://a.ee/own.jpg', step: null },
		{ url: 'https://a.ee/3.jpg', step: 3 }
	]);
	expect(steps).toEqual([
		blank(),
		{ added: [], link: 'https://a.ee/1.jpg', more: ['https://a.ee/1b.jpg'] },
		blank(),
		{ added: [], link: 'https://a.ee/3.jpg', more: [] }
	]);
	expect(linksOf(['', ' https://a.ee/a.jpg ', 'https://a.ee/b.jpg'], steps, 3)).toEqual({
		image_url: 'https://a.ee/a.jpg',
		pictures: [
			{ url: 'https://a.ee/b.jpg', step: null },
			{ url: 'https://a.ee/1.jpg', step: 1 },
			{ url: 'https://a.ee/1b.jpg', step: 1 }
		]
	});
	expect(linksOf([], [], 0)).toEqual({ image_url: null, pictures: [] });
});
