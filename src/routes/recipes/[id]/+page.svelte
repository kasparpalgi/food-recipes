<script lang="ts">
	import { resolve } from '$app/paths';
	import { formatIngredient, getRecipe, lines, minutes, scaleAmount } from '#lib';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
	const recipe = $derived(getRecipe(Number(params.id)));
	let servings = $state<number | null>(null);
</script>

<main class="mx-auto max-w-2xl p-4 text-lg">
	<a class="text-base text-gray-500" href={resolve('/')}>← All recipes</a>
	{#await recipe}
		<p class="mt-6 text-gray-500">Loading…</p>
	{:then r}
		{@const base = r.servings ?? 0}
		{@const shown = servings ?? base}
		{@const factor = base && shown ? shown / base : 1}
		<header class="mt-2 flex items-start justify-between gap-2">
			<h1 class="text-3xl font-semibold">{r.title}</h1>
			<a
				class="rounded border px-3 py-1 text-base"
				href={resolve('/recipes/[id]/edit', { id: String(r.id) })}>Edit</a
			>
		</header>
		{#if r.image_url}<img class="mt-4 w-full rounded" src={r.image_url} alt="" />{/if}
		{#if r.description}<p class="mt-3 whitespace-pre-line">{r.description}</p>{/if}

		<p class="mt-3 flex flex-wrap gap-x-4 text-base text-gray-600">
			{#if r.prep_min}<span>Prep {minutes(r.prep_min)}</span>{/if}
			{#if r.cook_min}<span>Cook {minutes(r.cook_min)}</span>{/if}
			{#each r.tags as t (t)}<span class="rounded bg-gray-100 px-1.5 whitespace-nowrap">{t}</span>{/each}
		</p>

		{#if r.ingredients.length}
			<section class="mt-6">
				<h2 class="flex items-center gap-3 text-xl font-semibold">
					Ingredients
					{#if base}
						<span class="flex items-center gap-2 text-base font-normal">
							<button
								class="h-9 w-9 rounded border"
								aria-label="Fewer servings"
								onclick={() => (servings = Math.max(1, shown - 1))}>−</button
							>
							{shown} servings
							<button
								class="h-9 w-9 rounded border"
								aria-label="More servings"
								onclick={() => (servings = shown + 1)}>+</button
							>
						</span>
					{/if}
				</h2>
				<ul class="mt-2 list-disc space-y-1 pl-6">
					{#each r.ingredients as i, n (n)}
						<li>{formatIngredient({ ...i, amount: scaleAmount(i.amount, factor) })}</li>
					{/each}
				</ul>
			</section>
		{/if}

		{#if r.steps}
			<section class="mt-6">
				<h2 class="text-xl font-semibold">Steps</h2>
				<ol class="mt-2 list-decimal space-y-3 pl-6">
					{#each lines(r.steps) as step, n (n)}<li>{step}</li>{/each}
				</ol>
			</section>
		{/if}

		{#if r.notes}<p class="mt-6 whitespace-pre-line text-gray-700">{r.notes}</p>{/if}
		{#if r.source_url}
			<p class="mt-6 text-base">
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external link -->
				<a class="break-all underline" href={r.source_url} target="_blank" rel="noreferrer"
					>{r.source_url}</a
				>
			</p>
		{/if}
	{:catch e}
		<p class="mt-6 text-red-600">{(e).message}</p>
	{/await}
</main>
