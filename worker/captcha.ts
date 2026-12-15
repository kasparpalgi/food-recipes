// Cloudflare Turnstile on sign-up, so bots can't make accounts. Off until both secrets are set:
// `wrangler secret put TURNSTILE_SITEKEY` and `TURNSTILE_SECRET` (README, Deploy).
export type CaptchaEnv = { TURNSTILE_SITEKEY?: string; TURNSTILE_SECRET?: string };

const VERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** The public key the sign-up form shows the widget with, or null when it is off. */
export const siteKey = (env: CaptchaEnv) => (env.TURNSTILE_SECRET && env.TURNSTILE_SITEKEY) || null;

/** Did a person solve it? Always yes while it is off. Each answer works once. */
export async function solved(env: CaptchaEnv, req: Request, answer: unknown) {
	if (!siteKey(env)) return true;
	if (typeof answer !== 'string' || !answer || answer.length > 2048) return false;
	const res = await fetch(VERIFY, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({
			secret: env.TURNSTILE_SECRET,
			response: answer,
			remoteip: req.headers.get('CF-Connecting-IP') ?? undefined
		})
	}).catch(() => null);
	const out = res?.ok ? await res.json<{ success?: boolean }>() : null;
	return out?.success === true;
}
