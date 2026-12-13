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

<main class="mx-auto max-w-sm px-6 pt-16">
	<h1 class="text-4xl">{signUp ? 'Create account' : 'Log in'}</h1>
	<form class="mt-6 flex flex-col gap-3" onsubmit={submit}>
		<input
			class="rounded-xl border border-input bg-card px-3 py-2.5 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
			type="email"
			autocomplete="email"
			placeholder="Email"
			required
			bind:value={email}
		/>
		<input
			class="rounded-xl border border-input bg-card px-3 py-2.5 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
			type="password"
			autocomplete={signUp ? 'new-password' : 'current-password'}
			placeholder="Password"
			minlength={signUp ? 8 : undefined}
			required
			bind:value={password}
		/>
		{#if error}<p class="text-sm text-lingon">{error}</p>{/if}
		<button
			class="h-11 rounded-xl bg-primary text-base font-medium text-primary-foreground transition hover:bg-primary/85 disabled:opacity-50"
			disabled={busy}
		>
			{signUp ? 'Create account' : 'Log in'}
		</button>
	</form>
	<button class="mt-4 text-sm text-moss underline" onclick={() => (signUp = !signUp)}>
		{signUp ? 'I have an account — log in' : 'No account? Create one'}
	</button>
</main>
