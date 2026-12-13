<!-- Where the "forgot password" email leads: /reset#token. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Button, Field, resetPassword } from '#lib';

	let password = $state('');
	let error = $state('');
	let busy = $state(false);

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		busy = true;
		error = '';
		try {
			await resetPassword(page.url.hash.slice(1), password);
			await goto(resolve('/'));
		} catch (err) {
			error = (err as Error).message;
		}
		busy = false;
	}
</script>

<svelte:head><title>New password</title></svelte:head>

<main class="mx-auto max-w-sm px-6 pt-16">
	<h1 class="text-4xl">New password</h1>
	<p class="mt-2 text-moss">This logs out all your devices.</p>
	<form class="mt-6 flex flex-col gap-3" onsubmit={submit}>
		<Field
			label="New password, at least 8 characters"
			type="password"
			autocomplete="new-password"
			minlength={8}
			bind:value={password}
		/>
		{#if error}<p class="text-sm text-lingon" role="alert">{error}</p>{/if}
		<Button type="submit" class="h-11 rounded-xl text-base" disabled={busy}>Save and log in</Button>
	</form>
	<a class="mt-4 inline-block text-sm text-moss underline" href={resolve('/login')}>Log in</a>
</main>
