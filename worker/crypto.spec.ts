import { describe, expect, it } from 'vitest';
import { hashPassword, newToken, sha256, verifyPassword } from './crypto';

describe('passwords', () => {
	it('verifies the right password and rejects a wrong one', async () => {
		const stored = await hashPassword('hunter22!');
		expect(stored).toMatch(/^pbkdf2\$100000\$/);
		expect(await verifyPassword('hunter22!', stored)).toBe(true);
		expect(await verifyPassword('hunter23!', stored)).toBe(false);
	});

	it('salts each hash', async () => {
		expect(await hashPassword('same')).not.toBe(await hashPassword('same'));
	});

	it('rejects a malformed stored hash', async () => {
		expect(await verifyPassword('x', 'garbage')).toBe(false);
	});
});

describe('tokens', () => {
	it('are 64 hex chars and unique', () => {
		const a = newToken();
		expect(a).toMatch(/^[0-9a-f]{64}$/);
		expect(newToken()).not.toBe(a);
	});

	it('hash to a stable SHA-256', async () => {
		expect(await sha256('abc')).toBe(
			'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
		);
	});
});
