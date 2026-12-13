// Two languages, Estonian by default. The English text is itself the key, so a text that is
// missing from et.ts shows in English; i18n.spec.ts finds those. Shared by the app and the Worker.
import { ET } from './et';
import { TAGS_ET } from './tags';

export const LANGS = { et: 'Eesti', en: 'English' };
export type Lang = keyof typeof LANGS;
export const readLang = (v: string | null | undefined): Lang => (v === 'en' ? 'en' : 'et');

const ALL: Record<string, string> = { ...TAGS_ET, ...ET };

/** `{name}` in the text becomes params.name, itself translated when it is a text we know. */
export function translate(lang: Lang, text: string, params: Record<string, unknown> = {}): string {
	const get = (s: string) => (lang === 'et' && Object.hasOwn(ALL, s) ? ALL[s] : s);
	return get(text).replace(/\{(\w+)\}/g, (hole, name: string) =>
		name in params ? get(String(params[name])) : hole
	);
}
