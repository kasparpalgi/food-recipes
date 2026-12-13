<script lang="ts">
	import ArrowLeft from '@jis3r/icons/icons/arrow-left';
	import Pencil from '@jis3r/icons/icons/pencil';
	import { resolve } from '$app/paths';
	import {
		Button,
		CookLog,
		formatIngredient,
		getRecipe,
		lines,
		minutes,
		nameOf,
		PlanAndShop,
		scaleAmount,
		Stars
	} from '#lib';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
	const recipe = $derived(getRecipe(Number(params.id)));
	let servings = $state<number | null>(null);
	const round = 'h-9 w-9 rounded-full border bg-card text-lg leading-none hover:bg-muted';
</script>

<svelte:head>
	{#await recipe then r}<title>{r.title}</title>{/await}
</svelte:head>

<main class="mx-auto max-w-2xl px-4 pt-4 pb-12 text-lg">
	<a
		class="inline-flex items-center gap-1.5 text-base text-moss hover:text-foreground"
		href={resolve('/')}><span aria-hidden="true"><ArrowLeft size={18} /></span>All recipes</a
	>
	{#await recipe}
		<p class="mt-6 text-moss">Loading…</p>
	{:then r}
		{@const base = r.servings ?? 0}
		{@const shown = servings ?? base}
		{@const factor = base && shown ? shown / base : 1}
		<header class="mt-4 flex items-start justify-between gap-3">
			<h1 class="text-4xl leading-tight">{r.title}</h1>
			{#if !r.added_by}
			<Button
				variant="outline"
				class="mt-1 h-9 rounded-xl"
				href={resolve('/recipes/[id]/edit', { id: String(r.id) })}
				><span aria-hidden="true"><Pencil size={16} /></span> Edit</Button
			>
			{/if}
		</header>

		<p class="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-base text-moss">
			{#if r.prep_min}<span>Prep <b class="text-foreground">{minutes(r.prep_min)}</b></span>{/if}
			{#if r.cook_min}<span>Cook <b class="text-foreground">{minutes(r.cook_min)}</b></span>{/if}
			{#if r.tags.length}<span>{r.tags.join(', ')}</span>{/if}
			{#if r.added_by}<span>From {nameOf(r.added_by)}</span>{/if}
		</p>

		{#key r.id}<CookLog id={r.id} cooking={r} />{/key}
		{#if r.others.length}
			<ul class="mt-3 flex flex-wrap gap-x-5 gap-y-1 px-4 text-base text-moss">
				{#each r.others as o (o.email)}
					<li class="flex items-center gap-1.5">{nameOf(o.email)} <Stars value={o.stars} /></li>
				{/each}
			</ul>
		{/if}

		{#if r.image_url}<img class="mt-6 w-full rounded-2xl" src={r.image_url} alt="" />{/if}
		{#if r.description}<p class="mt-5 whitespace-pre-line">{r.description}</p>{/if}

		{#if r.ingredients.length}
			<section class="mt-8">
				<h2 class="flex flex-wrap items-center justify-between gap-3 text-2xl">
					Ingredients
					{#if base}
						<span class="flex items-center gap-2 text-base font-normal tracking-normal">
							<button
								class={round}
								aria-label="Fewer servings"
								onclick={() => (servings = Math.max(1, shown - 1))}>−</button
							>
							<span class="min-w-24 text-center tabular-nums">{shown} {shown === 1 ? 'serving' : 'servings'}</span>
							<button class={round} aria-label="More servings" onclick={() => (servings = shown + 1)}
								>+</button
							>
						</span>
					{/if}
				</h2>
				<ul class="mt-3 divide-y divide-border/70">
					{#each r.ingredients as i, n (n)}
						<li class="py-2">{formatIngredient({ ...i, amount: scaleAmount(i.amount, factor) })}</li>
					{/each}
				</ul>
				{#key r.id}<PlanAndShop id={r.id} servings={base ? shown : null} />{/key}
			</section>
		{/if}

		{#if r.steps}
			<section class="mt-8">
				<h2 class="text-2xl">Steps</h2>
				<ol class="mt-3 space-y-4">
					{#each lines(r.steps) as step, n (n)}
						<li class="flex gap-4">
							<span
								class="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
								>{n + 1}</span
							>
							<span>{step}</span>
						</li>
					{/each}
				</ol>
			</section>
		{/if}

		{#if r.notes}
			<div class="mt-8 border-l-4 border-chanterelle pl-4">
				<p class="whitespace-pre-line">{r.notes}</p>
			</div>
		{/if}
		{#if r.source_url}
			<p class="mt-8 text-base text-moss">
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external link -->
				<a class="break-all underline" href={r.source_url} target="_blank" rel="noreferrer"
					>{r.source_url}</a
				>
			</p>
		{/if}
	{:catch e}
		<p class="mt-6 text-lingon">{e.message}</p>
	{/await}
</main>
