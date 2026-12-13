<!-- On the account page: who I share recipes with, and inviting one more. -->
<script lang="ts">
	import Send from '@jis3r/icons/icons/send';
	import { auth } from './auth.svelte';
	import Button from './Button.svelte';
	import { inkOf } from './cover';
	import Field from './Field.svelte';
	import {
		cancelInvite,
		getHousehold,
		invitePerson,
		removeMember,
		type HouseholdData
	} from './household';
	import { t } from './lang.svelte';
	import { pop, shift } from './motion';
	import MovingIcon from './MovingIcon.svelte';

	let home = $state<HouseholdData | null>(null);
	let email = $state('');
	let error = $state('');
	let done = $state('');
	let busy = $state(false);
	/** Whose "Remove" or "Leave" was tapped once and waits for the second tap. */
	let sure = $state<number | null>(null);

	async function run(call: Promise<HouseholdData>, message = '') {
		busy = true;
		error = done = '';
		sure = null;
		try {
			home = await call;
			done = message;
		} catch (e) {
			error = (e as Error).message;
		}
		busy = false;
		return !error;
	}
	void run(getHousehold());

	async function send(e: SubmitEvent) {
		e.preventDefault();
		if (await run(invitePerson(email), t('Invitation sent to {email}.', { email }))) email = '';
	}
	const quiet =
		'h-11 shrink-0 px-2 text-sm text-moss underline underline-offset-4 hover:text-lingon';
</script>

{#snippet person(id: number, email: string, note: string)}
	<span
		class="grid size-10 shrink-0 place-items-center rounded-full bg-field font-display text-lg text-on uppercase"
		data-ink={inkOf(id)}
		aria-hidden="true"
	>
		{email[0]}
	</span>
	<span class="min-w-0 flex-1 truncate">
		{email}{#if note}<span class="text-moss">, {note}</span>{/if}
	</span>
{/snippet}

<section class="panel">
	<h2 class="text-2xl">{t('Sharing')}</h2>
	<p class="mt-2 text-moss">
		{t(
			"Everyone here sees, rates and plans each other's recipes. Only who added a recipe can change it."
		)}
	</p>

	<ul class="mt-3 divide-y">
		{#each home?.members ?? [] as m (m.id)}
			{@const me = m.email === auth.user?.email}
			<li class="flex min-h-16 items-center gap-3" animate:shift in:pop out:pop>
				{@render person(m.id, m.email, me ? t('you') : '')}
				{#if home!.members.length > 1}
					<button
						class={[quiet, sure === m.id && 'font-semibold text-lingon']}
						disabled={busy}
						onclick={() => (sure === m.id ? void run(removeMember(m.id)) : (sure = m.id))}
					>
						{sure === m.id ? t('Stop sharing?') : me ? t('Leave') : t('Remove')}
					</button>
				{/if}
			</li>
		{/each}
		{#each home?.invites ?? [] as i (i.id)}
			<li class="flex min-h-16 items-center gap-3" animate:shift in:pop out:pop>
				{@render person(i.id, i.email, t('invited'))}
				<button class={quiet} disabled={busy} onclick={() => run(cancelInvite(i.id))}>
					{t('Cancel')}
				</button>
			</li>
		{/each}
	</ul>

	<form class="mt-3 grid gap-4" onsubmit={send}>
		<Field label={t('Invite by email')} type="email" autocomplete="off" bind:value={email} />
		<Button type="submit" disabled={busy}>
			<MovingIcon icon={Send} />{t('Send invitation')}
		</Button>
	</form>
	<p class="mt-3 text-moss empty:hidden" role="status">{done}</p>
	{#if error}<p class="mt-3 text-lingon" role="alert">{error}</p>{/if}
</section>
