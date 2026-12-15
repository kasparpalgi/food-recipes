<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import {
		Button,
		Captcha,
		Field,
		forgotPassword,
		Front,
		isTauri,
		logIn,
		signUp,
		signUpInfo,
		SITE,
		t,
		unfold
	} from '#lib';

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

	let sitekey = $state<string | null>(null);
	let captcha = $state('');
	/** Each answer works once: a failed sign-up asks again. */
	let tries = $state(0);
	// A new database has nobody to log in as yet.
	signUpInfo().then(
		(r) => {
			if (r.open) mode = 'signup';
			sitekey = r.captcha;
		},
		() => {}
	);
	// Turnstile does not run inside the app: there, the account is made on the website.
	const onWeb = $derived(mode === 'signup' && sitekey && isTauri);

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		busy = true;
		error = '';
		try {
			if (mode === 'forgot') {
				await forgotPassword(email);
				sent = true;
			} else {
				await (mode === 'signup' ? signUp(email, password, '', captcha) : logIn(email, password));
				await goto(resolve('/'));
			}
		} catch (err) {
			error = (err as Error).message;
			if (mode === 'signup') tries++;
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
	{#if onWeb}
		<p class="mt-5">{t('Create your account at {site}, then log in here.', { site: SITE })}</p>
	{:else if sent}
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
			{#if mode === 'signup' && sitekey}
				{#key tries}<Captcha {sitekey} bind:answer={captcha} />{/key}
			{/if}
			{#if error}<p class="text-sm text-lingon" role="alert">{error}</p>{/if}
			<Button
				type="submit"
				class="h-12"
				disabled={busy || (mode === 'signup' && !!sitekey && !captcha)}
			>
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
