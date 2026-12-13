// Who is logged in, shared by every page.
import { api, token, type User } from './api';

type Session = { token: string; user: User };

export const auth = $state<{ user: User | null; ready: boolean }>({ user: null, ready: false });

export async function loadUser(): Promise<void> {
	try {
		auth.user = token.get() ? (await api<{ user: User }>('/api/auth/me')).user : null;
	} catch (e) {
		if ((e as { status?: number }).status === 401) token.set(null);
		auth.user = null;
	}
	auth.ready = true;
}

export async function logIn(email: string, password: string, signUp = false): Promise<void> {
	const path = signUp ? '/api/auth/signup' : '/api/auth/login';
	const s = await api<Session>(path, { method: 'POST', body: JSON.stringify({ email, password }) });
	token.set(s.token);
	auth.user = s.user;
}

export async function logOut(): Promise<void> {
	await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
	token.set(null);
	auth.user = null;
}
