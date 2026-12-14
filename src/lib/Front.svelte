<!-- The pages before the login: a form, beside an uncut sheet of labels. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import logo from './assets/favicon.svg';
	import { auth } from './auth.svelte';
	import Cover from './Cover.svelte';
	import { t } from './lang.svelte';
	import LangPick from './LangPick.svelte';
	import { inTurn, pop } from './motion';

	let { title, children }: { title: string; children: Snippet } = $props();

	const SHEET = [
		'juustusupp seentega',
		'marineeritud kurgid',
		'frittata seentega',
		'khachapuri',
		'friikartulid',
		'lõhe sidruniga',
		'pasta seentega',
		'kukeseenekaste',
		'õunapirukas',
		'kebab',
		'pannkoogid maasikatega',
		'tomatisalat'
	];
	const INKS = ['navy', 'cream', 'mist'];
	/** In turn, one step further on each row of three, so that no two alike touch. */
	const inkAt = (n: number) => INKS[(n + Math.floor(n / 3)) % INKS.length];
	/** Now and then one of them wakes up. */
	let awake = $state(-1);
	$effect(() => {
		const timer = setInterval(() => (awake = Math.floor(Math.random() * SHEET.length)), 1200);
		return () => clearInterval(timer);
	});
</script>

<svelte:head><title>{title}</title></svelte:head>

<!-- Someone who is logged in can follow an emailed link too: then the bar with the tabs is there. -->
<div
	class={[
		'grid grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1',
		auth.user ? 'min-h-[calc(100dvh-4rem)]' : 'min-h-dvh'
	]}
>
	<div class="relative h-44 overflow-hidden bg-muted lg:order-last lg:h-auto" aria-hidden="true">
		<div
			class="absolute top-1/2 left-1/2 grid w-[115%] -translate-1/2 -rotate-8 grid-cols-4 gap-2 lg:w-[125%] lg:grid-cols-3 lg:gap-4"
		>
			{#each SHEET as dish, n (dish)}
				<div
					class="label aspect-square p-[10%]"
					data-ink={inkAt(n)}
					in:pop|global={{ delay: inTurn(n) }}
				>
					<span class="label-field"></span>
					<div class="relative size-full"><Cover title={dish} awake={n === awake} /></div>
				</div>
			{/each}
		</div>
	</div>
	<main class="mx-auto flex w-full max-w-sm flex-col px-6 py-5">
		<header class="flex items-center justify-between gap-3">
			<p class={['flex items-center gap-2.5 font-display text-xl', auth.user && 'invisible']}>
				<img src={logo} alt="" class="size-10" />
				{t('Recipes')}
			</p>
			<LangPick />
		</header>
		<div class="my-auto py-8">
			<h1 class="text-4xl">{title}</h1>
			{@render children()}
		</div>
	</main>
</div>
