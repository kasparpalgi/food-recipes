<script lang="ts">
	import LogOut from '@jis3r/icons/icons/log-out';
	import { resolve } from '$app/paths';
	import {
		auth,
		Back,
		Button,
		changePassword,
		Field,
		Homes,
		Household,
		LangPick,
		logOut,
		MovingIcon,
		t,
		Taste
	} from '#lib';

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

<main class="mx-auto max-w-[64rem] px-4 pb-12 md:px-6">
	<div class="py-2 md:pt-4"><Back href={resolve('/')}>{t('All recipes')}</Back></div>
	<header class="flex items-center justify-between gap-3">
		<div class="min-w-0">
			<h1 class="text-4xl lg:text-5xl">{t('Account')}</h1>
			<p class="mt-1.5 truncate text-steel">{auth.user?.email}</p>
		</div>
		<Button variant="outline" class="bg-card" onclick={logOut}>
			<MovingIcon icon={LogOut} />{t('Log out')}
		</Button>
	</header>

	<div class="mt-6 grid items-start gap-4 *:min-w-0 md:grid-cols-2">
		<Household />
		<div class="grid gap-4 *:min-w-0">
			<Homes />
			<section class="panel flex items-center justify-between gap-3">
				<h2 class="text-2xl">{t('Language')}</h2>
				<LangPick />
			</section>
			<section id="taste" class="panel scroll-mt-20">
				<h2 class="mb-4 text-2xl">{t('AI suggestions')}</h2>
				<Taste />
			</section>
			<section class="panel">
				<h2 class="text-2xl">{t('Change password')}</h2>
				<form class="mt-4 grid gap-4" onsubmit={submit}>
					<!-- Tells the password manager which account this is. -->
					<input
						type="email"
						name="username"
						autocomplete="username"
						value={auth.user?.email}
						readonly
						hidden
					/>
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
					<Button type="submit" variant="outline" disabled={busy}>{t('Change password')}</Button>
				</form>
				<p class="mt-3 text-steel empty:hidden" role="status">
					{#if done}{t('Password changed. Your other devices are logged out.')}{/if}
				</p>
				{#if error}<p class="mt-3 text-lingon" role="alert">{error}</p>{/if}
			</section>
		</div>
	</div>
</main>
