<script lang="ts">
	import ArrowLeft from '@jis3r/icons/icons/arrow-left';
	import Pencil from '@jis3r/icons/icons/pencil';
	import { resolve } from '$app/paths';
	import {
		Button,
		CookLog,
		formatIngredient,
		getRecipe,
		imageUrl,
		lines,
		minutes,
		nameOf,
		PlanAndShop,
		scaleAmount,
		Stars,
		t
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
		href={resolve('/')}><span aria-hidden="true"><ArrowLeft size={18} /></span>{t('All recipes')}</a
	>
	{#await recipe}
		<p class="mt-6 text-moss">{t('Loading…')}</p>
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
				><span aria-hidden="true"><Pencil size={16} /></span> {t('Edit')}</Button
			>
			{/if}
		</header>

		<p class="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-base text-moss">
			{#if r.prep_min}<span>{t('Prep')} <b class="text-foreground">{minutes(r.prep_min)}</b></span>{/if}
			{#if r.cook_min}<span>{t('Cook')} <b class="text-foreground">{minutes(r.cook_min)}</b></span>{/if}
			{#if r.category}
				<!-- eslint-disable svelte/no-navigation-without-resolve -- resolved, plus a query -->
				<a
					class="font-semibold text-foreground underline decoration-chanterelle decoration-2 underline-offset-4"
					href="{resolve('/')}?{new URLSearchParams({ category: r.category })}">{r.category}</a
				>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			{/if}
			{#if r.tags.length}<span>{r.tags.map((tag) => t(tag)).join(', ')}</span>{/if}
			{#if r.added_by}<span>{t('From {name}', { name: nameOf(r.added_by) })}</span>{/if}
		</p>

		{#key r.id}<CookLog id={r.id} cooking={r} />{/key}
		{#if r.others.length}
			<ul class="mt-3 flex flex-wrap gap-x-5 gap-y-1 px-4 text-base text-moss">
				{#each r.others as o (o.email)}
					<li class="flex items-center gap-1.5">{nameOf(o.email)} <Stars value={o.stars} /></li>
				{/each}
			</ul>
		{/if}

		{@const pictures = [...r.images.map(imageUrl), ...(r.image_url ? [r.image_url] : [])]}
		{#if pictures.length}
			<!-- The first one large, the rest two in a row. -->
			<div class="mt-6 grid grid-cols-2 gap-2">
				{#each pictures as src, n (src)}
					<img
						class={['w-full rounded-2xl', n ? 'aspect-square object-cover' : 'col-span-2']}
						{src}
						alt=""
					/>
				{/each}
			</div>
		{/if}
		{#if r.description}<p class="mt-5 wrap-anywhere whitespace-pre-line">{r.description}</p>{/if}

		{#if r.ingredients.length}
			<section class="mt-8">
				<h2 class="flex flex-wrap items-center justify-between gap-3 text-2xl">
					{t('Ingredients')}
					{#if base}
						<span class="flex items-center gap-2 text-base font-normal tracking-normal">
							<button
								class={round}
								aria-label={t('Fewer servings')}
								onclick={() => (servings = Math.max(1, shown - 1))}>−</button
							>
							<span class="min-w-24 text-center tabular-nums">{shown === 1 ? t('1 serving') : t('{n} servings', { n: shown })}</span>
							<button class={round} aria-label={t('More servings')} onclick={() => (servings = shown + 1)}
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
				<h2 class="text-2xl">{t('Steps')}</h2>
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
				<p class="wrap-anywhere whitespace-pre-line">{r.notes}</p>
			</div>
		{/if}
		{#if r.links.length}
			<section class="mt-8">
				<h2 class="text-2xl">{t('Links')}</h2>
				<ul class="mt-3 space-y-3 text-base">
					{#each r.links as l, n (n)}
						<li>
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external link -->
							<a class="break-all underline" href={l.url} target="_blank" rel="noreferrer">{l.url}</a>
							{#if l.comment}<p class="text-moss">{l.comment}</p>{/if}
						</li>
					{/each}
				</ul>
			</section>
		{/if}
	{:catch e}
		<p class="mt-6 text-lingon">{e.message}</p>
	{/await}
</main>
