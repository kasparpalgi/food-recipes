// Which language a text is in, by its common words and letters: enough to know what to translate.
import type { Lang } from '../src/lib/i18n';

const ET = /[õäöüš]|\b(ja|või|ning|kuni|lisa|see|on|ei|kui|ka|nt|maitse|järgi|minutit)\b/gi;
const EN = /\b(the|and|or|with|until|add|of|to|for|in|a|is|minutes|taste)\b/gi;

/** Estonian or English, or null if it doesn't tell. */
export function langOf(s: string): Lang | null {
	const et = s.match(ET)?.length ?? 0;
	const en = s.match(EN)?.length ?? 0;
	return et === en ? null : et > en ? 'et' : 'en';
}

// Letters and words of each, and of the languages recipes get imported from: a German "Zwiebeln
// schälen" has Estonian letters, and "ja" is a Finnish word too.
const SIGNS: [RegExp, string][] = [
	[/[õäöü]/, 'ja või ning kuni lisa see on ei kui ka siis peale koos umbes minutit maitse järgi'],
	[/^$/, 'the and or with until add of to for in a is on it into minutes taste about then'],
	[/[äö]/, 'ja tai sekä on ei kunnes noin minuuttia lisää kanssa kun sitten mukaan joukkoon hyvin'],
	[/[äöüß]/, 'und oder mit die der das den dem in im ein eine einen bis zu auf für von etwa dann'],
	[/[äöåæø]/, 'och og eller med i på till til en ett et den det som av af tills minuter ca'],
	[/[éèêàçœ]/, 'et ou avec le la les de des du un une dans à au pour en sur puis environ'],
	[/[ñáéíóú]/, 'y o con el la los las de del un una en al para hasta por que se'],
	[/[àèéìòù]/, 'e o con il lo la gli le di del della un una in nel al per fino poi circa'],
	[/[ãõçáéê]/, 'e ou com o a os as de do da um uma em no na para até por que'],
	[/[ąćęłńśźż]/, 'i lub z ze na do w we aż przez oraz się minut około po'],
	[/[āčēģīķļņšūž]/, 'un vai ar līdz uz no pie apmēram minūtes pēc tad lai'],
	[/[ąčęėįšųūž]/, 'ir arba su iki ant į iš apie minučių po kad'],
	[/\p{Script=Cyrillic}/u, '']
];
const LANGS = SIGNS.map(([letters, words]) => ({ letters, words: new Set(words.split(' ')) }));

/** Neither Estonian nor English. */
export function isForeign(s: string): boolean {
	const words = s.toLowerCase().match(/\p{L}+/gu) ?? [];
	const [et, en, ...others] = LANGS.map(
		(l) => words.filter((w) => l.words.has(w) || l.letters.test(w)).length
	);
	return Math.max(...others) > Math.max(et, en);
}
