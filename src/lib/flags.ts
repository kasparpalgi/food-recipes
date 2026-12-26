// Flags: the emoji in a recipe's title says which country the dish is from. In the address and the
// API a flag is its two-letter code, "am" for 🇦🇲. Country names come from the browser.
import type { Lang } from './i18n';
import { slugOf } from './slug';

const FLAG = /\p{RI}\p{RI}/gu;
const A = 0x1f1e6;

export const flagOf = (code: string) =>
	String.fromCodePoint(...[...code].map((c) => A + c.charCodeAt(0) - 97));

/** The codes of the flags in a title. */
export const flagsIn = (title: string) =>
	(title.match(FLAG) ?? []).map((flag) =>
		[...flag].map((c) => String.fromCharCode(97 + c.codePointAt(0)! - A)).join('')
	);

/** Takes the flag out of a title, or puts it at the end. */
export const toggleFlag = (title: string, code: string) =>
	flagsIn(title).includes(code)
		? title.replace(new RegExp(`\\s*${flagOf(code)}`, 'u'), '').trim()
		: `${title.trimEnd()} ${flagOf(code)}`.trimStart();

/** Every country and territory with a flag. */
export const COUNTRIES = (
	'ad ae af ag ai al am ao aq ar as at au aw ax az ba bb bd be bf bg bh bi bj bl bm bn bo bq br bs ' +
	'bt bw by bz ca cc cd cf cg ch ci ck cl cm cn co cr cu cv cw cx cy cz de dj dk dm do dz ec ee eg ' +
	'eh er es et eu fi fj fk fm fo fr ga gb gd ge gf gg gh gi gl gm gn gp gq gr gt gu gw gy hk hn hr ' +
	'ht hu ic id ie il im in iq ir is it je jm jo jp ke kg kh ki km kn kp kr kw ky kz la lb lc li lk ' +
	'lr ls lt lu lv ly ma mc md me mf mg mh mk ml mm mn mo mp mq mr ms mt mu mv mw mx my mz na nc ne ' +
	'nf ng ni nl no np nr nu nz om pa pe pf pg ph pk pl pm pn pr ps pt pw py qa re ro rs ru rw sa sb ' +
	'sc sd se sg sh si sj sk sl sm sn so sr ss st sv sx sy sz tc td tf tg th tj tk tl tm tn to tr tt ' +
	'tv tw tz ua ug us uy uz va vc ve vg vi vn vu wf ws xk ye yt za zm zw'
).split(' ');

const names = {
	et: new Intl.DisplayNames('et', { type: 'region' }),
	en: new Intl.DisplayNames('en', { type: 'region' })
};
export const countryName = (code: string, lang: Lang) =>
	names[lang].of(code.toUpperCase()) ?? code.toUpperCase();

/** What people also call them. */
const ALSO: Record<string, string[]> = {
	us: ['USA'],
	gb: ['UK', 'Inglismaa', 'England', 'Šotimaa', 'Scotland']
};

/** The countries with a word that starts with what is typed, in either language and with or
 *  without the dots and hooks: "sve" finds Šveits. The ones whose name starts so come first. */
export function findCountries(codes: string[], typed: string, lang: Lang): string[] {
	const start = slugOf(typed);
	/** 0: a name starts so, 1: a later word does, 2: none. */
	const rank = (code: string) => {
		const names = [countryName(code, 'et'), countryName(code, 'en'), ...(ALSO[code] ?? [])];
		const slugs = names.map(slugOf);
		if (slugs.some((s) => s.startsWith(start))) return 0;
		return slugs.some((s) => s.includes('-' + start)) ? 1 : 2;
	};
	return codes
		.map((code) => ({ code, name: countryName(code, lang), rank: rank(code) }))
		.filter((c) => c.rank < 2)
		.sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name, lang))
		.map((c) => c.code);
}
