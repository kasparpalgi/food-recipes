<!-- Where an invitation email leads: /join#token. Makes the account, or logs in to the one
     the email already has, and joins. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { auth, Button, Field, joinHousehold, LangPick, logIn, readInvite, signUp, t } from '#lib';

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
				await joinHousehold(token);
			} else await signUp(email, password, token);
			await goto(resolve('/'));
		} catch (err) {
			error = (err as Error).message;
		}
		busy = false;
	}
</script>

<svelte:head><title>{t('Join')}</title></svelte:head>

<main class="mx-auto max-w-sm px-6 pt-6">
	<div class="mb-10 flex justify-end"><LangPick /></div>
	<h1 class="text-4xl">{t('Share recipes')}</h1>
	{#await invite}
		<p class="mt-6 text-moss">{t('Loading…')}</p>
	{:then { email, from, known }}
		<p class="mt-2 text-moss">
			{t("With {from}. You will see and rate each other's recipes.", { from })}
			{#if known}{t('You stop sharing with anyone you share with now.')}{/if}
		</p>
		<form class="mt-6 flex flex-col gap-3" onsubmit={submit}>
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
			<Button type="submit" class="h-11 rounded-xl text-base" disabled={busy}>
				{known ? t('Join') : t('Create account and join')}
			</Button>
		</form>
	{:catch e}
		<p class="mt-6" role="alert">{e.message}. {t('Ask for a new one.')}</p>
	{/await}
</main>
