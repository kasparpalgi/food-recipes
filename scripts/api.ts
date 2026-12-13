// Shared by the scripts here: log in with EMAIL and PASSWORD from the environment, call the API.
//
//   read -r 'EMAIL?Email: '; read -rs 'PASSWORD?Password: '; export EMAIL PASSWORD   (zsh)
//
// API=http://localhost:8787 talks to a local Worker instead of the live one.
const API = process.env.API ?? 'https://food-recipes.food-1bb.workers.dev';
let token = '';

export async function call<T>(path: string, method = 'GET', body?: object): Promise<T> {
	const res = await fetch(API + path, {
		method,
		headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
		body: body && JSON.stringify(body)
	});
	const data = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
	if (!res.ok) throw new Error(`${method} ${path}: ${data?.error ?? res.status}`);
	return data as T;
}

export async function login() {
	const { EMAIL: email, PASSWORD: password } = process.env;
	({ token } = await call<{ token: string }>('/api/auth/login', 'POST', { email, password }));
}
export const logout = () => call('/api/auth/logout', 'POST');
