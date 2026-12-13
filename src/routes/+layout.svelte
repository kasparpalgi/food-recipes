<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { auth, loadUser } from '#lib';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	const isLogin = $derived(page.url.pathname === resolve('/login'));

	void loadUser();

	// Everything but /login needs a user; a logged-in user has no use for /login.
	$effect(() => {
		if (!auth.ready) return;
		if (!auth.user && !isLogin) void goto(resolve('/login'));
		if (auth.user && isLogin) void goto(resolve('/'));
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{#if auth.ready && (auth.user || isLogin)}
	{@render children()}
{/if}
