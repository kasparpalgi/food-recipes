<!-- Where an invitation email leads: /join#token. Makes the account, or logs in to the one
     the email already has, and joins. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { auth, Button, Field, Front, joinHome, logIn, readInvite, signUp, t } from '#lib';

	const token = $derived(page.url.hash.slice(1));
	const invite = $derived(readInvite(token));
	let password = $state('');
	let error = $state('');
	let busy = $state(false);

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		busy = true;
		error = '';
		try {
			const { email, known } = await invite;
			if (known) {
				if (auth.user?.email !== email) await logIn(email, password);
				await joinHome(token);
				// There they can add the recipes they already have.
				await goto(resolve('/account'));
			} else {
				await signUp(email, password, token);
				await goto(resolve('/'));
			}
		} catch (err) {
			error = (err as Error).message;
		}
		busy = false;
	}
</script>

<Front title={t('Share recipes')}>
	{#await invite}
		<div class="mt-5 h-40 blank" role="status"><span class="sr-only">{t('Loading…')}</span></div>
	{:then { email, from, home, known }}
		<p class="mt-2 text-steel">
			{t(
				'{from} invites you to the home “{home}”. Its recipes, week plan, shopping list and pantry are shared.',
				{ from, home }
			)}
			{#if known}{t('You keep the homes you have.')}{/if}
		</p>
		<form class="mt-5 grid gap-4" onsubmit={submit}>
			<Field label={t('Email')} type="email" autocomplete="username" value={email} readonly />
			{#if auth.user?.email !== email}
				<Field
					label={known ? t('Your password') : t('Choose a password, at least 8 characters')}
					type="password"
					autocomplete={known ? 'current-password' : 'new-password'}
					minlength={known ? undefined : 8}
					bind:value={password}
				/>
			{/if}
			{#if error}<p class="text-sm text-lingon" role="alert">{error}</p>{/if}
			<Button type="submit" class="h-12" disabled={busy}>
				{known ? t('Join') : t('Create account and join')}
			</Button>
		</form>
	{:catch e}
		<p class="mt-5" role="alert">{e.message}. {t('Ask for a new one.')}</p>
	{/await}
</Front>
