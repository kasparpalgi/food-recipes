import { describe, expect, it } from 'vitest';
import { drawingOf, inkOf } from './cover';

describe('drawingOf', () => {
	it('reads the dish from the title, in Estonian and English', () => {
		const titles = {
			Bigos: 'pot',
			'French/English fries': 'fries',
			'Jacket potato (ahjukartul)': 'potato',
			Praekartul: 'pan',
			'Khachapuri Adjaruli (Georgian cheese bread boat)': 'boat',
			'Kiire ja toitev kukeseene-kanapasta': 'pasta',
			'Klassikaline koorene kukeseenekaste': 'sauce',
			'Kohev ahjuküpsetatud kukeseenevorm': 'dish',
			'Koorene kukeseenesupp sulatatud juustuga': 'bowl',
			'Kukeseene ja lehtkapsa frittata': 'frittata',
			'Kukeseenepirukas (quiche)': 'pie',
			'Lüle kebab': 'skewer',
			'Pasuts dolma': 'rolls',
			'Restoraniklassi kukeseenerisoto': 'plate',
			'Rootsipärane kukeseeneröstsai Parmesani juustuga': 'toast',
			'Setu kartuli-tangupuder seentega': 'pot',
			'Soolakurk (värske hapukurk)': 'jar',
			'Vanaema klassikaline äädikamarinaad': 'jar',
			// "Pancake" and "pannkook" have a cake in them.
			'Blueberry pancakes': 'pancakes',
			Pannkoogid: 'pancakes',
			Õunakook: 'cake'
		};
		const drawn = Object.keys(titles).map((title) => [title, drawingOf(title).dish]);
		expect(Object.fromEntries(drawn)).toEqual(titles);
	});

	it('fills it with the first three things the title names', () => {
		expect(drawingOf('Koorene kukeseenesupp sulatatud juustuga').bits).toEqual([
			'chanterelle',
			'cheese'
		]);
		// Juniper berries are not just any berries.
		expect(drawingOf('Kadakamarjadega marineeritud kukeseened').bits).toEqual([
			'juniper',
			'chanterelle'
		]);
		expect(drawingOf('Sibula, porgandi, tomati ja kartuli supp').bits).toHaveLength(3);
	});

	it('goes by the tags when the title says nothing, and else draws a plate', () => {
		expect(drawingOf('Vanaema lemmik', ['soup', 'stove']).dish).toBe('bowl');
		expect(drawingOf('Vanaema lemmik')).toEqual({ dish: 'plate', bits: [] });
	});
});

it('gives each recipe one ink, and neighbours different ones', () => {
	const inks = Array.from({ length: 36 }, (_, id) => inkOf(id));
	expect(new Set(inks).size).toBe(7);
	expect(inks.filter((ink, id) => ink === inks[id + 1])).toEqual([]);
});
