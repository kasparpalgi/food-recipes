import { expect, it } from 'vitest';
import { fillEmpty } from './fill';

const form = () => ({
	category: '',
	description: 'Mine',
	servings: null,
	prep_min: null,
	cook_min: 20,
	ingredients: ' ',
	steps: '',
	notes: '',
	tags: '',
	links: [{ url: '', comment: '' }],
	image_url: ''
});
const answer = {
	description: 'Theirs',
	servings: null,
	prep_min: 10,
	cook_min: 0,
	ingredients: ['1 muna', 'sool'],
	tags: ['oven', 'easy'],
	links: [{ url: 'https://example.com/', comment: '' }],
	image_url: 'https://example.com/a.jpg'
};

it('fills only what is empty, and says what', () => {
	const f = form();
	expect(fillEmpty(f, answer, false)).toEqual([
		'Ettevalmistusaeg',
		'Koostisosad',
		'Sildid',
		'Link',
		'Pilt'
	]);
	expect(f).toMatchObject({
		description: 'Mine',
		cook_min: 20,
		prep_min: 10,
		ingredients: '1 muna\nsool',
		tags: 'ahi, lihtne',
		links: answer.links,
		image_url: answer.image_url
	});
});

it('leaves the picture alone when one is uploaded', () => {
	const f = form();
	expect(fillEmpty(f, answer, true)).not.toContain('Pilt');
	expect(f.image_url).toBe('');
});
