import { expect, it } from 'vitest';
import { isForeign, langOf } from './lang-of';

it('tells Estonian and English apart', () => {
	expect(langOf('Lisa sibul ja hauta, kuni on pehme.')).toBe('et');
	expect(langOf('Add the onion and cook until soft.')).toBe('en');
	expect(langOf('Bigos')).toBeNull();
});

it('knows a recipe in another language', () => {
	for (const s of [
		'Zwiebeln schälen und in Würfel schneiden. Mit dem Hackfleisch anbraten, bis es braun ist.',
		'Kuori ja hienonna sipulit. Paista pannulla, kunnes ne ovat pehmeitä, noin 5 minuuttia.',
		'Skala och hacka löken. Stek den i smör på medelvärme tills den är mjuk.',
		'Épluchez les oignons et faites-les revenir dans le beurre avec du sel.',
		'Pela las cebollas y fríe con el aceite hasta que se doren.',
		'Tritare la cipolla e farla rosolare con un filo di olio, poi aggiungere il pomodoro.',
		'Obierz cebulę i podsmaż na maśle, aż się zeszkli.',
		'Очистите лук и обжарьте на масле до мягкости.'
	])
		expect(isForeign(s), s).toBe(true);
	for (const s of [
		'Koori ja haki sibulad. Prae pannil, kuni on pehmed, umbes 5 minutit. Lisa või ja köögiviljad.',
		'Peel the onions and fry them in butter until soft. Add a splash of crème fraîche.',
		'Bigos',
		''
	])
		expect(isForeign(s), s).toBe(false);
});
