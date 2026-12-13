// The people I share recipes with: API calls.
import { api } from './api';

type Person = { id: number; email: string };
/** members includes me. */
export type HouseholdData = { members: Person[]; invites: Person[] };
/** known: the invited email already has an account. */
export type InviteInfo = { email: string; from: string; known: boolean };

const send = <T>(path: string, body: object) =>
	api<T>(`/api/household${path}`, { method: 'POST', body: JSON.stringify(body) });

export const getHousehold = () => api<HouseholdData>('/api/household');
export const invitePerson = (email: string) => send<HouseholdData>('/invites', { email });
export const readInvite = (token: string) => send<InviteInfo>('/invite', { token });
export const joinHousehold = (token: string) => send<HouseholdData>('/join', { token });
export const cancelInvite = (id: number) =>
	api<HouseholdData>(`/api/household/invites/${id}`, { method: 'DELETE' });
/** With my own id: I leave. Everyone keeps the recipes they added. */
export const removeMember = (id: number) =>
	api<HouseholdData>(`/api/household/members/${id}`, { method: 'DELETE' });
