// The language the app is in, remembered on this device.
import { readLang, translate, type Lang } from './i18n';

const KEY = 'lang';
const inBrowser = typeof localStorage !== 'undefined';
// Links in English emails carry ?lang=en.
const asked = inBrowser ? new URLSearchParams(location.search).get('lang') : null;
if (asked) localStorage.setItem(KEY, readLang(asked));

let now = $state<Lang>(readLang(inBrowser ? localStorage.getItem(KEY) : null));

export const lang = {
	get now() {
		return now;
	},
	set(next: Lang) {
		now = next;
		localStorage.setItem(KEY, next);
	},
	/** For dates. */
	get locale() {
		return now === 'et' ? 'et-EE' : 'en-GB';
	}
};

/** The text in the app's language. Read in a template, it changes with the language. */
export const t = (text: string, params?: Record<string, unknown>) => translate(now, text, params);
