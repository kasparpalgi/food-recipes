<!-- Where the "forgot password" email leads: /reset#token. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Button, Field, Front, resetPassword, t } from '#lib';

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

<Front title={t('New password')}>
	<p class="mt-2 text-steel">{t('This logs out all your devices.')}</p>
	<form class="mt-5 grid gap-4" onsubmit={submit}>
		<Field
			label={t('New password, at least 8 characters')}
			type="password"
			autocomplete="new-password"
			minlength={8}
			bind:value={password}
		/>
		{#if error}<p class="text-sm text-lingon" role="alert">{error}</p>{/if}
		<Button type="submit" class="h-12" disabled={busy}>{t('Save and log in')}</Button>
	</form>
	<a class="mt-5 inline-block text-steel underline" href={resolve('/login')}>{t('Log in')}</a>
</Front>
