<!-- On the account page: who I share recipes with, and inviting one more. -->
<script lang="ts">
	import { auth } from './auth.svelte';
	import { Button } from './components/ui/button';
	import Field from './Field.svelte';
	import {
		cancelInvite,
		getHousehold,
		invitePerson,
		removeMember,
		type HouseholdData
	} from './household';
	import { t } from './lang.svelte';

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
	const quiet = 'h-11 px-2 text-sm text-moss underline underline-offset-4 hover:text-lingon';
</script>

<section class="mt-10">
	<h2 class="text-2xl">{t('Sharing')}</h2>
	<p class="mt-1 text-moss">
		{t(
			"Everyone here sees, rates and plans each other's recipes. Only who added a recipe can change it."
		)}
	</p>

	<ul class="mt-3 divide-y">
		{#each home?.members ?? [] as m (m.id)}
			{@const me = m.email === auth.user?.email}
			<li class="flex min-h-14 items-center justify-between gap-3">
				<span class="min-w-0 truncate">
					{m.email}{#if me}<span class="text-moss">, {t('you')}</span>{/if}
				</span>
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
			<li class="flex min-h-14 items-center justify-between gap-3">
				<span class="min-w-0 truncate text-moss">{i.email}, {t('invited')}</span>
				<button class={quiet} disabled={busy} onclick={() => run(cancelInvite(i.id))}>
					{t('Cancel')}
				</button>
			</li>
		{/each}
	</ul>

	<form class="mt-3 flex flex-col gap-3" onsubmit={send}>
		<Field label={t('Invite by email')} type="email" autocomplete="off" bind:value={email} />
		<Button type="submit" class="h-11 rounded-xl text-base" disabled={busy}>
			{t('Send invitation')}
		</Button>
	</form>
	<p class="mt-3 text-moss empty:hidden" role="status">{done}</p>
	{#if error}<p class="mt-3 text-lingon" role="alert">{error}</p>{/if}
</section>
