<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Button, Field, forgotPassword, Front, logIn, signUp, signUpOpen, t, unfold } from '#lib';

	// The landing page's "Create account" comes with ?signup.
	let mode = $state<'login' | 'signup' | 'forgot'>(
		page.url.searchParams.has('signup') ? 'signup' : 'login'
	);
	const title = $derived(
		{ login: t('Log in'), signup: t('Create account'), forgot: t('Forgot password') }[mode]
	);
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

<Front {title}>
	{#if sent}
		<p class="mt-5" role="status">
			{t(
				'If {email} has an account, a link to set a new password is on its way. It works for an hour. Check spam too.',
				{ email }
			)}
		</p>
	{:else}
		<form class="mt-5 grid gap-4" onsubmit={submit}>
			<Field label={t('Email')} type="email" autocomplete="username" bind:value={email} />
			{#if mode !== 'forgot'}
				<div transition:unfold>
					<Field
						label={t('Password')}
						type="password"
						autocomplete={mode === 'signup' ? 'new-password' : 'current-password'}
						minlength={mode === 'signup' ? 8 : undefined}
						bind:value={password}
					/>
				</div>
			{/if}
			{#if error}<p class="text-sm text-lingon" role="alert">{error}</p>{/if}
			<Button type="submit" class="h-12" disabled={busy}>
				{mode === 'forgot' ? t('Email me a link') : title}
			</Button>
		</form>
	{/if}
	{#if mode === 'login'}
		<button class="mt-3 h-11 text-steel underline" onclick={() => show('forgot')}>
			{t('Forgot password?')}
		</button>
		<button class="h-11 text-steel underline" onclick={() => show('signup')}>
			{t('No account? Create one')}
		</button>
	{:else}
		<button class="mt-3 h-11 text-steel underline" onclick={() => show('login')}>
			{t('Back to log in')}
		</button>
	{/if}
</Front>
