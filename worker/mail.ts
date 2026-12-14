// Sends plain-text email through Resend, with EZY's key and domain.
import { readLang, translate } from '../src/lib/i18n';

export interface MailEnv {
	/** Secret: `wrangler secret put RESEND_API_KEY`. */
	RESEND_API_KEY?: string;
	/** Only set by the tests, to catch the mail. */
	MAIL_URL?: string;
}
const FROM = 'Retseptid <noreply@ezysmart.cc>';
/** The live site's name. retsept.ezysmart.ee is a Worker in the EZY account that passes every
 *  request on to this one, which then sees its own workers.dev address. */
const SITE = 'https://retsept.ezysmart.ee';

/** Where links in mail go: the live site, or the local one that sent it. */
const siteOf = (url: URL) => (url.hostname.endsWith('.workers.dev') ? SITE : url.origin);

/** For the mail a request causes: texts in the sender's language, links back to this site. */
export function mailFor(req: Request) {
	const lang = readLang(req.headers.get('Accept-Language'));
	return {
		t: (text: string, params?: Record<string, unknown>) => translate(lang, text, params),
		// After #, so the token never reaches a server log.
		link: (page: string, token: string) =>
			`${siteOf(new URL(req.url))}/${page}${lang === 'en' ? '?lang=en' : ''}#${token}`
	};
}

/** False when it could not be sent; the reason is in the Worker's log. */
export async function sendMail(env: MailEnv, to: string, subject: string, paragraphs: string[]) {
	try {
		const res = await fetch(env.MAIL_URL ?? 'https://api.resend.com/emails', {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${env.RESEND_API_KEY}`,
				'Content-Type': 'application/json',
				'User-Agent': 'food-recipes' // Resend refuses requests without one
			},
			body: JSON.stringify({ from: FROM, to: [to], subject, text: paragraphs.join('\n\n') })
		});
		if (!res.ok) console.error('Mail refused', res.status, await res.text());
		return res.ok;
	} catch (e) {
		console.error('Mail failed', e);
		return false;
	}
}
