// My homes and the people in the one I have open, shared by every page.
import { api } from './api';
import { openedHome } from './home';
import { seen } from './recipes';
import type { ShopSet } from './shops';

type Person = { id: number; email: string };
export type HouseholdData = {
	/** The id of the open one. */
	home: number;
	homes: { id: number; name: string }[];
	/** The shops the open one chooses from. */
	shops: ShopSet;
	/** Me included. */
	members: Person[];
	invites: Person[];
	/** How many recipes I added are not in the open home. */
	elsewhere: number;
};
/** home: its name. known: the invited email already has an account. */
export type InviteInfo = { email: string; from: string; home: string; known: boolean };

/** changes: how many times another home was opened; the pages start anew then. */
export const household = $state<{ now: HouseholdData | null; changes: number }>({
	now: null,
	changes: 0
});

/** Takes the answer in. After a change the recipes may be others, so the last list is dropped. */
async function load(method = 'GET', path = '', body?: object) {
	const data = await api<HouseholdData>(`/api/household${path}`, {
		method,
		body: body && JSON.stringify(body)
	});
	openedHome.set(data.home);
	if (method !== 'GET') forget();
	if (household.now && household.now.home !== data.home) household.changes++;
	household.now = data;
}
const forget = () => Object.assign(seen, { list: null, categories: [] });

export const loadHousehold = () => load();
export const createHome = (name: string) => load('POST', '', { name });
export const renameHome = (name: string) => load('PUT', '', { name });
export const setShops = (shops: ShopSet) => load('PUT', '/shops', { shops });
/** Puts every recipe I added into the open home. */
export const addMyRecipes = () => load('POST', '/recipes');
export const invitePerson = (email: string) => load('POST', '/invites', { email });
export const cancelInvite = (id: number) => load('DELETE', `/invites/${id}`);
export const joinHome = (token: string) => load('POST', '/join', { token });
/** With my own id: I leave. Everyone takes along the recipes they added. */
export const removeMember = (id: number) => load('DELETE', `/members/${id}`);
export const readInvite = (token: string) =>
	api<InviteInfo>('/api/household/invite', { method: 'POST', body: JSON.stringify({ token }) });

export async function openHome(id: number) {
	openedHome.set(id);
	forget();
	await loadHousehold();
}

/** On logging out. */
export function closeHousehold() {
	openedHome.set(null);
	household.now = null;
	forget();
}
