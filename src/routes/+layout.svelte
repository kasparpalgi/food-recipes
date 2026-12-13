<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { auth, loadUser, Tabs } from '#lib';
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
	<div class="flex min-h-dvh flex-col">
		<div class="flex-1">{@render children()}</div>
		{#if auth.user}<Tabs />{/if}
	</div>
{/if}
