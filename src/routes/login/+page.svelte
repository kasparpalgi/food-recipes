<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { logIn } from '#lib';

	let email = $state('');
	let password = $state('');
	let signUp = $state(false);
	let error = $state('');
	let busy = $state(false);

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		busy = true;
		error = '';
		try {
			await logIn(email, password, signUp);
			await goto(resolve('/'));
		} catch (err) {
			error = (err as Error).message;
		} finally {
			busy = false;
		}
	}
</script>

<main class="mx-auto max-w-sm p-6">
	<h1 class="text-2xl font-semibold">{signUp ? 'Create account' : 'Log in'}</h1>
	<form class="mt-6 flex flex-col gap-3" onsubmit={submit}>
		<input
			class="rounded border px-3 py-2"
			type="email"
			autocomplete="email"
			placeholder="Email"
			required
			bind:value={email}
		/>
		<input
			class="rounded border px-3 py-2"
			type="password"
			autocomplete={signUp ? 'new-password' : 'current-password'}
			placeholder="Password"
			minlength={signUp ? 8 : undefined}
			required
			bind:value={password}
		/>
		{#if error}<p class="text-sm text-red-600">{error}</p>{/if}
		<button class="rounded bg-black py-2 text-white disabled:opacity-50" disabled={busy}>
			{signUp ? 'Create account' : 'Log in'}
		</button>
	</form>
	<button class="mt-4 text-sm text-gray-600 underline" onclick={() => (signUp = !signUp)}>
		{signUp ? 'I have an account — log in' : 'No account? Create one'}
	</button>
</main>
