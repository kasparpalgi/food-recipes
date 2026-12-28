import { describe, expect, it } from 'vitest';
import { metricDraft, metricIngredient, metricLine, metricText as m } from './metric';

describe('metricText', () => {
	it('turns cups, pounds, ounces and sticks of butter into ml and g, rounded', () => {
		expect(m('1 cup milk')).toBe('240 ml milk');
		expect(m('⅓ cups oil')).toBe('80 ml oil');
		expect(m('1 1/2 - 2 lb. beef')).toBe('680–910 g beef');
		expect(m('2 to 3 cups flour')).toBe('480–720 ml flour');
		expect(m('3 pounds potatoes')).toBe('1,4 kg potatoes');
		expect(m('1 and 1/2 cups sugar')).toBe('360 ml sugar');
		expect(m('1-1/2 cups sugar')).toBe('360 ml sugar');
		expect(m('1/4-1/2 cup water')).toBe('60–120 ml water');
		expect(m('½ stick unsalted butter')).toBe('57 g unsalted butter');
		expect(m('8 fl. oz cream')).toBe('240 ml cream');
		expect(m('1 lb 4 oz beef')).toBe('570 g beef');
	});

	it('keeps the sizes of packs apart from how many there are', () => {
		expect(m('2 8-ounce packages cream cheese')).toBe('2 (230 g) packages cream cheese');
		expect(m('1 (14.5 oz) can tomatoes')).toBe('1 (410 g) can tomatoes');
	});

	it("keeps the page's own metric measure when it gives both", () => {
		expect(m('800g / 28 oz canned tomato')).toBe('800g canned tomato');
		expect(m('1 cup (125 g) flour')).toBe('125 g flour');
		expect(m('1 cup (140gms) flour')).toBe('140gms flour');
		expect(m('500 g/1lb 2oz pack puff pastry')).toBe('500 g pack puff pastry');
		expect(m('1 cup / 250ml milk')).toBe('250ml milk');
		expect(m('1 cup peas (4 1/2 ounces; 128 g)')).toBe('240 ml peas (128 g)');
		expect(m('Heat to 375°F (190°C).')).toBe('Heat to 190°C.');
		expect(m('180°C / 350°F (160°C fan)')).toBe('180°C (160°C fan)');
		expect(m('180°C/350°F, or 250g/8oz dried')).toBe('180°C, or 250g dried');
		expect(m('a 33 x 22 x 7 cm / 13 x 9 x 2.5" dish')).toBe('a 33 x 22 x 7 cm dish');
	});

	it('turns °F and inches into °C and cm', () => {
		expect(m('Preheat oven to 400 degrees F.')).toBe('Preheat oven to 200 °C.');
		expect(m('Bake at 350 degrees for 20 minutes')).toBe('Bake at 180 °C for 20 minutes');
		expect(m('until 145° F inside')).toBe('until 63 °C inside');
		expect(m('oil at 350-375°F')).toBe('oil at 180–190 °C');
		expect(m('a 9x13-inch pan, 1/4 inch thick')).toBe('a 23x33 cm pan, 0,6 cm thick');
		expect(m('a 10- to 12-inch pan')).toBe('a 25 to 30 cm pan');
	});

	it('leaves everything else alone', () => {
		for (const s of [
			'2 tbsp oil and 1 tsp salt',
			'200 g jahu, 2 dl piima, 180 °C, 1,5 l vett',
			'1 stick cinnamon and 2 celery sticks',
			'Turn it 90 degrees. Bake at 180 degrees C.',
			'My 3 "secret" tips',
			'Add 1 cup'.replace('1', 'a')
		])
			expect(m(s)).toBe(s);
	});
});

it("takes the page's own weight from the end of an ingredient", () => {
	expect(metricLine('1 1/4 cups granulated sugar (250 g)')).toBe('250 g granulated sugar');
	expect(metricLine('½ cup flour, leveled ((60g))')).toBe('60g flour, leveled');
	expect(metricLine('3/4 cup plus 2 tablespoons cocoa powder (75 g)')).toBe('75 g cocoa powder');
	expect(metricLine('10 tablespoons butter (142 g)')).toBe('10 tablespoons butter (142 g)');
	expect(metricLine('1 cup rice (see note)')).toBe('240 ml rice (see note)');
});

it('splits a saved line again only when it changed', () => {
	const pork = { amount: '1', unit: '', food: 'pound ground pork', note: 'lean' };
	expect(metricIngredient(pork)).toEqual({
		amount: '450',
		unit: 'g',
		food: 'ground pork',
		note: 'lean'
	});
	const salt = { amount: '', unit: '', food: 'soola (peent), pipart', note: '' };
	expect(metricIngredient(salt)).toBe(salt);
});

it('gives back the same draft when it was metric already', () => {
	const draft = { title: 'Supp', description: '', steps: 'Keeda.', notes: '', tags: [], links: [] };
	const rest = { category: '', servings: 4, prep_min: null, cook_min: null, image_url: null };
	const d = { ...draft, ...rest, ingredients: ['1 kg kapsast'] };
	expect(metricDraft(d)).toBe(d);
	expect(metricDraft({ ...d, ingredients: ['1 lb beef'] }).ingredients).toEqual(['450 g beef']);
});
