<!-- The top of a recipe: its label from the list, opened up. It starts with what the list knew
     (`recipe` is a ListedRecipe then) and stays the same element when the rest arrives. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import CookLog from './CookLog.svelte';
	import Cover from './Cover.svelte';
	import { inkOf } from './cover';
	import { t } from './lang.svelte';
	import { stamp } from './motion';
	import { carried } from './opening.svelte';
	import { dayMonth } from './plan';
	import { minutes, nameOf, pictureOf } from './recipes';
	import type { Cooking, ListedRecipe, Recipe } from './recipes';
	import Stars from './Stars.svelte';
	import Title from './Title.svelte';

	let { recipe: r }: { recipe: ListedRecipe | Recipe } = $props();
	const full = $derived('cooked' in r ? r : null);
	const photo = $derived(pictureOf(r));
	/** My stars and days: the recipe's, and then what each button's answer makes of them. */
	let log = $derived<Cooking | null>(
		full?.guest ? null : full && { stars: full.stars, cooked: full.cooked }
	);
	const last = $derived(log ? log.cooked[0] : r.last_cooked);
</script>

<header
	class="label grid overflow-hidden md:min-h-96 md:grid-cols-[1.15fr_1fr]"
	data-ink={inkOf(r.id)}
>
	<span class="label-field" style:view-transition-name={carried(r.id, 'label')}></span>
	<div
		class={[
			'relative aspect-4/3 overflow-hidden md:order-last md:aspect-auto',
			!photo && 'p-4 pt-6 max-md:pb-0 md:p-6'
		]}
		style:view-transition-name={carried(r.id, 'picture')}
		style:view-transition-class={photo && 'photo'}
	>
		{#if photo}
			<div class="absolute inset-0"><Cover title={r.title} {photo} /></div>
		{:else}
			<Cover title={r.title} tags={r.tags} awake />
		{/if}
		<!-- A postmark with the day it was last made. As a list of one, so that only a new day is
		     stamped with a bang and not the one that was there. -->
		{#each last ? [last] : [] as day (day)}
			<p
				class="absolute top-5 right-5 grid size-22 -rotate-12 place-content-center rounded-full border-2 border-field bg-on text-center text-sm leading-tight text-field outline-3 outline-on md:top-7 md:right-7 md:size-26"
				aria-hidden="true"
				in:stamp
			>
				{t('Made')}
				<span class="font-display text-lg leading-tight md:text-xl">{dayMonth(day)}</span>
			</p>
		{/each}
	</div>

	<div class="relative flex flex-col items-start justify-between gap-6 p-6 md:p-10">
		<!-- Full width: the title measures itself against it, and has no width of its own. -->
		<div class="w-full">
			<Title
				tag="h1"
				text={r.title}
				size="clamp(2rem, 4.6vw, 3.6rem)"
				name={carried(r.id, 'title')}
			/>
			<div class="mt-4 space-y-1" style:view-transition-name={carried(r.id, 'facts')}>
				<p class="flex flex-wrap gap-x-5 gap-y-1">
					{#if r.prep_min}<span>{t('Prep')} <b>{minutes(r.prep_min)}</b></span>{/if}
					{#if r.cook_min}<span>{t('Cook')} <b>{minutes(r.cook_min)}</b></span>{/if}
					{#if full?.category}
						<!-- eslint-disable svelte/no-navigation-without-resolve -- resolved, plus a query -->
						<a
							class="font-semibold underline decoration-2 underline-offset-4"
							href="{resolve('/')}?{new URLSearchParams({ category: full.category })}"
						>
							{full.category_name || full.category}
						</a>
						<!-- eslint-enable svelte/no-navigation-without-resolve -->
					{/if}
					{#if r.added_by}<span>{t('From {name}', { name: nameOf(r.added_by) })}</span>{/if}
				</p>
				{#if r.tags.length}<p>{r.tags.map((tag) => t(tag)).join(', ')}</p>{/if}
				{#each full?.others ?? [] as o (o.email)}
					<p class="flex items-center gap-1.5">{nameOf(o.email)} <Stars value={o.stars} /></p>
				{/each}
			</div>
		</div>
		<!-- As high as it will be, so that nothing jumps when it comes. -->
		<div class="min-h-24 w-full" style:view-transition-name={carried(r.id, 'log')}>
			{#if log}{#key r.id}<CookLog id={r.id} bind:log />{/key}{/if}
		</div>
	</div>
</header>
