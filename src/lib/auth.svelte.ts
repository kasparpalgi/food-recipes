// Who is logged in, shared by every page.
import { api, token, type User } from './api';
import { closeHousehold, loadHousehold } from './homes-state.svelte';

type Session = { token: string; user: User };

export const auth = $state<{ user: User | null; ready: boolean }>({ user: null, ready: false });

/** Nothing waits for it and fails: without it only the choice of homes is missing. */
const homes = () => loadHousehold().catch(() => {});

export async function loadUser(): Promise<void> {
	if (token.get()) void homes();
	try {
		auth.user = token.get() ? (await api<{ user: User }>('/api/auth/me')).user : null;
	} catch (e) {
		if ((e as { status?: number }).status === 401) token.set(null);
		auth.user = null;
	}
	auth.ready = true;
}

/** Every call that answers with a new session: the old token, if any, is replaced. */
async function start(action: string, body: object): Promise<void> {
	const s = await api<Session>(`/api/auth/${action}`, {
		method: 'POST',
		body: JSON.stringify(body)
	});
	token.set(s.token);
	await homes();
	auth.user = s.user;
}
export const logIn = (email: string, password: string) => start('login', { email, password });
/** invite: the token of an invitation link; its email is used, whatever `email` says. */
export const signUp = (email: string, password: string, invite = '') =>
	start('signup', { email, password, token: invite });
export const resetPassword = (token: string, password: string) =>
	start('reset', { token, password });
/** Logs out every other device. */
export const changePassword = (current: string, password: string) =>
	start('password', { current, password });

export const forgotPassword = (email: string) =>
	api('/api/auth/forgot', { method: 'POST', body: JSON.stringify({ email }) });
/** Can a new account be made without an invitation? Only on an empty database. */
export const signUpOpen = async () => (await api<{ open: boolean }>('/api/auth/signup')).open;

export async function logOut(): Promise<void> {
	await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
	token.set(null);
	auth.user = null;
	closeHousehold();
}
