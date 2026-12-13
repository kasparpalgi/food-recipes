// Password hashing (PBKDF2-SHA256) and session tokens, on Web Crypto only.
// 100 000 iterations is the most the Workers runtime allows.
const ITERATIONS = 100_000;
const enc = new TextEncoder();

const b64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const hex = (buf: ArrayBuffer) =>
	[...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

async function pbkdf2(
	password: string,
	salt: Uint8Array<ArrayBuffer>,
	iterations: number
): Promise<Uint8Array> {
	const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, [
		'deriveBits'
	]);
	const bits = await crypto.subtle.deriveBits(
		{ name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
		key,
		256
	);
	return new Uint8Array(bits);
}

/** Returns `pbkdf2$<iterations>$<salt>$<hash>`, base64. */
export async function hashPassword(password: string): Promise<string> {
	const salt = crypto.getRandomValues(new Uint8Array(16));
	return `pbkdf2$${ITERATIONS}$${b64(salt)}$${b64(await pbkdf2(password, salt, ITERATIONS))}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
	const [kind, iter, salt, hash] = stored.split('$');
	if (kind !== 'pbkdf2' || !iter || !salt || !hash) return false;
	const got = await pbkdf2(password, unb64(salt), Number(iter));
	const want = unb64(hash);
	// Constant-time compare.
	let diff = got.length ^ want.length;
	for (let i = 0; i < got.length; i++) diff |= got[i] ^ (want[i] ?? 0);
	return diff === 0;
}

export function newToken(): string {
	return hex(crypto.getRandomValues(new Uint8Array(32)).buffer);
}

export async function sha256(text: string): Promise<string> {
	return hex(await crypto.subtle.digest('SHA-256', enc.encode(text)));
}
