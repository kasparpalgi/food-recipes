<script lang="ts">
	import { resolve } from '$app/paths';
	import { auth, Button, changePassword, Field, Household, LangPick, logOut, t } from '#lib';

	let current = $state('');
	let password = $state('');
	let error = $state('');
	let done = $state(false);
	let busy = $state(false);

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		busy = true;
		error = '';
		done = false;
		try {
			await changePassword(current, password);
			current = password = '';
			done = true;
		} catch (err) {
			error = (err as Error).message;
		}
		busy = false;
	}
</script>

<svelte:head><title>{t('Account')}</title></svelte:head>

<main class="mx-auto max-w-2xl px-4 pt-4 pb-12">
	<a class="text-moss" href={resolve('/')}>← {t('All recipes')}</a>
	<header class="mt-2 flex items-end justify-between gap-3">
		<div class="min-w-0">
			<h1 class="text-4xl">{t('Account')}</h1>
			<p class="mt-1 truncate text-moss">{auth.user?.email}</p>
		</div>
		<Button variant="outline" class="h-10 rounded-xl" onclick={logOut}>{t('Log out')}</Button>
	</header>

	<section class="mt-8 flex items-center justify-between gap-3">
		<h2 class="text-2xl">{t('Language')}</h2>
		<LangPick />
	</section>

	<Household />

	<section class="mt-10">
		<h2 class="text-2xl">{t('Change password')}</h2>
		<form class="mt-3 flex flex-col gap-3" onsubmit={submit}>
			<!-- Tells the password manager which account this is. -->
			<input type="email" autocomplete="username" value={auth.user?.email} readonly hidden />
			<Field
				label={t('Current password')}
				type="password"
				autocomplete="current-password"
				bind:value={current}
			/>
			<Field
				label={t('New password, at least 8 characters')}
				type="password"
				autocomplete="new-password"
				minlength={8}
				bind:value={password}
			/>
			<Button type="submit" class="h-11 rounded-xl text-base" disabled={busy}>
				{t('Change password')}
			</Button>
		</form>
		<p class="mt-3 text-moss empty:hidden" role="status">
			{#if done}{t('Password changed. Your other devices are logged out.')}{/if}
		</p>
		{#if error}<p class="mt-3 text-lingon" role="alert">{error}</p>{/if}
	</section>
</main>
