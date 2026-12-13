<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { auth, lang, loadUser, Tabs } from '#lib';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	const isLogin = $derived(page.url.pathname === resolve('/login'));

	void loadUser();

	$effect(() => {
		document.documentElement.lang = lang.now;
	});

	// The links we email open these, with or without a login.
	const isPublic = $derived(
		['/login', '/join', '/reset'].some((p) => page.url.pathname === resolve(p as '/'))
	);

	// Everything else needs a user; a logged-in user has no use for /login.
	$effect(() => {
		if (!auth.ready) return;
		if (!auth.user && !isPublic) void goto(resolve('/login'));
		if (auth.user && isLogin) void goto(resolve('/'));
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{#if auth.ready && (auth.user || isPublic)}
	<div class="flex min-h-dvh flex-col">
		<div class="flex-1">{@render children()}</div>
		{#if auth.user}<Tabs />{/if}
	</div>
{/if}
