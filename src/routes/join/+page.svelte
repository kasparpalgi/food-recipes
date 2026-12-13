<!-- Where an invitation email leads: /join#token. Makes the account, or logs in to the one
     the email already has, and joins. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { auth, Button, Field, joinHousehold, logIn, readInvite, signUp } from '#lib';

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

<svelte:head><title>Join</title></svelte:head>

<main class="mx-auto max-w-sm px-6 pt-16">
	<h1 class="text-4xl">Share recipes</h1>
	{#await invite}
		<p class="mt-6 text-moss">Loading…</p>
	{:then { email, from, known }}
		<p class="mt-2 text-moss">
			With {from}. You will see and rate each other's recipes{known
				? ', and stop sharing with anyone you share with now'
				: ''}.
		</p>
		<form class="mt-6 flex flex-col gap-3" onsubmit={submit}>
			<Field label="Email" type="email" autocomplete="username" value={email} readonly />
			{#if auth.user?.email !== email}
				<Field
					label={known ? 'Your password' : 'Choose a password, at least 8 characters'}
					type="password"
					autocomplete={known ? 'current-password' : 'new-password'}
					minlength={known ? undefined : 8}
					bind:value={password}
				/>
			{/if}
			{#if error}<p class="text-sm text-lingon" role="alert">{error}</p>{/if}
			<Button type="submit" class="h-11 rounded-xl text-base" disabled={busy}>
				{known ? 'Join' : 'Create account and join'}
			</Button>
		</form>
	{:catch e}
		<p class="mt-6" role="alert">{e.message}. Ask for a new one.</p>
	{/await}
</main>
