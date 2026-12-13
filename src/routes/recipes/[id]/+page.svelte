<script lang="ts">
	import Pencil from '@jis3r/icons/icons/pencil';
	import { innerHeight } from 'svelte/reactivity/window';
	import { resolve } from '$app/paths';
	import {
		Back,
		Button,
		getRecipe,
		imageUrl,
		Ingredients,
		inkOf,
		lines,
		MovingIcon,
		RecipeHead,
		seen,
		t,
		type Recipe
	} from '#lib';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
	const id = $derived(Number(params.id));
	let r = $state.raw<Recipe | null>(null);
	let error = $state('');
	/** The label can open at once with what the list knew; the rest follows. */
	const head = $derived(r ?? seen.list?.find((x) => x.id === id) ?? null);

	$effect(() => {
		const now = id;
		r = null;
		error = '';
		getRecipe(now).then(
			(x) => now === id && (r = x),
			(e: Error) => (error = e.message)
		);
	});

	/** How high the ingredients are. They stay in sight beside the steps if all of them fit. */
	let tall = $state(0);
	/** All pictures but the first, which is on the label. */
	const pictures = $derived(
		r ? [...r.images.map(imageUrl), ...(r.image_url ? [r.image_url] : [])].slice(1) : []
	);
</script>

<svelte:head><title>{head?.title ?? t('Recipes')}</title></svelte:head>

<main class="mx-auto max-w-[70rem] px-4 pb-14 md:px-6">
	<div class="flex min-h-11 items-center justify-between py-2 md:pt-4">
		<Back href={resolve('/')}>{t('All recipes')}</Back>
		{#if r && !r.added_by}
			<Button
				variant="outline"
				class="bg-card"
				href={resolve('/recipes/[id]/edit', { id: String(r.id) })}
			>
				<MovingIcon icon={Pencil} size={16} />
				{t('Edit')}
			</Button>
		{/if}
	</div>

	{#if error}<p class="my-6 text-lingon" role="alert">{error}</p>{/if}
	{#if head}<RecipeHead recipe={head} />{:else if !error}<div class="blank h-96"></div>{/if}

	<div
		class="mt-6 grid items-start gap-x-12 gap-y-9 text-lg md:mt-10 md:grid-cols-[minmax(17rem,22rem)_1fr]"
		data-ink={inkOf(id)}
	>
		{#if r}
			{#if r.description}
				<p class="max-w-[65ch] text-xl leading-relaxed wrap-anywhere whitespace-pre-line md:col-span-2">
					{r.description}
				</p>
			{/if}
			{#if r.ingredients.length}
				<div
					class={[tall < (innerHeight.current ?? 0) - 100 && 'md:sticky md:top-22']}
					bind:clientHeight={tall}
				>
					{#key id}<Ingredients recipe={r} />{/key}
				</div>
			{/if}
			<div class={['grid gap-9', !r.ingredients.length && 'md:col-span-2']}>
				{#if r.steps}
					<section>
						<h2 class="text-3xl">{t('Steps')}</h2>
						<ol class="mt-5 space-y-6">
							{#each lines(r.steps) as step, n (n)}
								<li class="flex gap-4">
									<span
										class="grid size-10 shrink-0 place-items-center rounded-full bg-field font-display text-xl text-on"
										aria-hidden="true">{n + 1}</span
									>
									<span class="max-w-[65ch] pt-1.5 leading-relaxed">{step}</span>
								</li>
							{/each}
						</ol>
					</section>
				{/if}
				{#if r.notes}
					<section class="max-w-[72ch] rounded-lg bg-tint p-5 md:p-6">
						<h2 class="text-2xl">{t('Notes')}</h2>
						<p class="mt-2 leading-relaxed wrap-anywhere whitespace-pre-line">{r.notes}</p>
					</section>
				{/if}
				{#if pictures.length}
					<div class="grid grid-cols-2 gap-3">
						{#each pictures as src (src)}
							<img class="aspect-square w-full rounded-lg object-cover" {src} alt="" loading="lazy" />
						{/each}
					</div>
				{/if}
				{#if r.links.length}
					<section>
						<h2 class="text-2xl">{t('Links')}</h2>
						<ul class="mt-3 space-y-3 text-base">
							{#each r.links as l, n (n)}
								<li>
									<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external link -->
									<a class="break-all underline underline-offset-4" href={l.url} target="_blank" rel="noreferrer">{l.url}</a>
									{#if l.comment}<p class="text-moss">{l.comment}</p>{/if}
								</li>
							{/each}
						</ul>
					</section>
				{/if}
			</div>
		{:else if !error}
			<div class="blank h-96"></div>
			<div class="grid gap-4">
				{#each { length: 5 }, n (n)}<div class="blank h-14"></div>{/each}
			</div>
		{/if}
	</div>
</main>
