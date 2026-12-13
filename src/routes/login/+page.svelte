<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Button, Field, forgotPassword, logIn, signUp, signUpOpen } from '#lib';

	const TITLES = { login: 'Log in', signup: 'Create account', forgot: 'Forgot password' };
	let mode = $state<keyof typeof TITLES>('login');
	let email = $state('');
	let password = $state('');
	let error = $state('');
	let sent = $state(false);
	let busy = $state(false);

	// A new database has nobody to log in as yet.
	signUpOpen().then(
		(open) => open && (mode = 'signup'),
		() => {}
	);

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		busy = true;
		error = '';
		try {
			if (mode === 'forgot') {
				await forgotPassword(email);
				sent = true;
			} else {
				await (mode === 'signup' ? signUp : logIn)(email, password);
				await goto(resolve('/'));
			}
		} catch (err) {
			error = (err as Error).message;
		} finally {
			busy = false;
		}
	}

	function show(next: typeof mode) {
		mode = next;
		error = '';
		sent = false;
	}
</script>

<svelte:head><title>{TITLES[mode]}</title></svelte:head>

<main class="mx-auto max-w-sm px-6 pt-16">
	<h1 class="text-4xl">{TITLES[mode]}</h1>
	{#if sent}
		<p class="mt-6" role="status">
			If {email} has an account, a link to set a new password is on its way. It works for an hour. Check
			spam too.
		</p>
	{:else}
		<form class="mt-6 flex flex-col gap-3" onsubmit={submit}>
			<Field label="Email" type="email" autocomplete="username" bind:value={email} />
			{#if mode !== 'forgot'}
				<Field
					label="Password"
					type="password"
					autocomplete={mode === 'signup' ? 'new-password' : 'current-password'}
					minlength={mode === 'signup' ? 8 : undefined}
					bind:value={password}
				/>
			{/if}
			{#if error}<p class="text-sm text-lingon" role="alert">{error}</p>{/if}
			<Button type="submit" class="h-11 rounded-xl text-base" disabled={busy}>
				{mode === 'forgot' ? 'Email me a link' : TITLES[mode]}
			</Button>
		</form>
	{/if}
	{#if mode === 'login'}
		<button class="mt-4 text-sm text-moss underline" onclick={() => show('forgot')}>
			Forgot password?
		</button>
		<p class="mt-4 text-sm text-moss">
			No account? Ask someone who has one to invite you from their account page.
		</p>
	{:else}
		<button class="mt-4 text-sm text-moss underline" onclick={() => show('login')}>
			Back to log in
		</button>
	{/if}
</main>
