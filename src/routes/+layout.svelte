<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { flushSync } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { goto, onNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { auth, HomePick, household, idOf, lang, loadUser, Nav, opening } from '#lib';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	const isLogin = $derived(page.url.pathname === resolve('/login'));

	void loadUser();

	$effect(() => {
		document.documentElement.lang = lang.now;
	});

	// The links we email open these, with or without a login, and / shows the landing page. A
	// recipe too: a public one shows, any other sends to /login (its page does that).
	const isPublic = $derived(
		['/', '/login', '/join', '/reset'].some((p) => page.url.pathname === resolve(p as '/')) ||
			page.route.id === '/recipes/[id]'
	);

	// Everything else needs a user; a logged-in user has no use for /login.
	$effect(() => {
		if (!auth.ready) return;
		if (!auth.user && !isPublic) void goto(resolve('/login'));
		if (auth.user && isLogin) void goto(resolve('/'));
	});

	// Pages change the way the tabs lie, and a label opens into its recipe: see motion.css.
	const TABS = ['/', '/week', '/pantry', '/shopping'];
	onNavigate(({ from, to, complete }) => {
		if (!document.startViewTransition || prefersReducedMotion.current) return;
		if (from?.url.pathname === to?.url.pathname) return; // Only the filters changed.
		const [a, b] = [from, to].map((p) => TABS.indexOf(p?.route.id ?? ''));
		const way = a < 0 || b < 0 ? 0 : Math.sign(b - a);
		document.documentElement.style.setProperty('--way', String(way));
		const recipe = [from, to].find((p) => p?.route.id === '/recipes/[id]');
		if (recipe && (a === 0 || b === 0))
			flushSync(() => (opening.id = idOf(recipe.params?.id ?? '')));
		return new Promise((go) => {
			const change = document.startViewTransition(async () => {
				go();
				await complete;
			});
			void change.finished.finally(() => (opening.id = null));
		});
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{#if auth.ready && (auth.user || isPublic)}
	{#if auth.user}<Nav />{/if}
	<div class={[auth.user && 'pb-16 md:pb-0']}>
		{#if auth.user}<div class="px-4 pt-3 md:px-6 md:*:w-56 xl:hidden"><HomePick /></div>{/if}
		{#key household.changes}{@render children()}{/key}
	</div>
{/if}
