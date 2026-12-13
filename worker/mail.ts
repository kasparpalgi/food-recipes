// Sends plain-text email through Resend, with EZY's key and domain.
export interface MailEnv {
	/** Secret: `wrangler secret put RESEND_API_KEY`. */
	RESEND_API_KEY?: string;
	/** Only set by the tests, to catch the mail. */
	MAIL_URL?: string;
}
const FROM = 'Retseptid <noreply@ezysmart.cc>';

/** False when it could not be sent; the reason is in the Worker's log. */
export async function sendMail(env: MailEnv, to: string, subject: string, text: string) {
	try {
		const res = await fetch(env.MAIL_URL ?? 'https://api.resend.com/emails', {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${env.RESEND_API_KEY}`,
				'Content-Type': 'application/json',
				'User-Agent': 'food-recipes' // Resend refuses requests without one
			},
			body: JSON.stringify({ from: FROM, to: [to], subject, text })
		});
		if (!res.ok) console.error('Mail refused', res.status, await res.text());
		return res.ok;
	} catch (e) {
		console.error('Mail failed', e);
		return false;
	}
}
