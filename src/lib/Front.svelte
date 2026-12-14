<!-- The pages before the login: a form, beside photos of the best dishes. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import logo from './assets/favicon.svg';
	import { auth } from './auth.svelte';
	import { NAME, SLOGAN } from './brand';
	import LangPick from './LangPick.svelte';
	import Showcase from './Showcase.svelte';

	let { title, children }: { title: string; children: Snippet } = $props();
</script>

<svelte:head><title>{title} · {NAME}</title></svelte:head>

<!-- Someone who is logged in can follow an emailed link too: then the bar with the tabs is there. -->
<div
	class={[
		'grid grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1',
		auth.user ? 'min-h-[calc(100dvh-4rem)]' : 'min-h-dvh'
	]}
>
	<div class="relative h-44 overflow-hidden bg-muted lg:order-last lg:h-auto" aria-hidden="true">
		<Showcase />
	</div>
	<main class="mx-auto flex w-full max-w-sm flex-col px-6 py-5">
		<header class="flex items-center justify-between gap-3">
			<p class={['flex items-center gap-2.5', auth.user && 'invisible']}>
				<img src={logo} alt="" class="size-10" />
				<span class="flex flex-col leading-tight">
					<span class="font-display text-xl">{NAME}</span>
					<span class="text-xs tracking-widest whitespace-nowrap text-muted-foreground uppercase">
						{SLOGAN}
					</span>
				</span>
			</p>
			<LangPick />
		</header>
		<div class="my-auto py-8">
			<h1 class="text-4xl">{title}</h1>
			{@render children()}
		</div>
	</main>
</div>
