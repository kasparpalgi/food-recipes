<script lang="ts">
	import { resolve } from '$app/paths';
	import { Back, getRecipe, idOf, RecipeForm, t } from '#lib';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
	const recipe = $derived(getRecipe(idOf(params.id)));
</script>

<svelte:head><title>{t('Edit recipe')}</title></svelte:head>

<main class="mx-auto max-w-[70rem] px-4 pb-12 md:px-6">
	<div class="py-2 md:pt-4">
		<Back href={resolve('/recipes/[id]', { id: params.id })}>{t('Back')}</Back>
	</div>
	<h1 class="text-4xl lg:text-5xl">{t('Edit recipe')}</h1>
	{#await recipe}
		<div class="mt-6 blank h-120" role="status"><span class="sr-only">{t('Loading…')}</span></div>
	{:then r}
		{#key r.id}<RecipeForm recipe={r} />{/key}
	{:catch e}
		<p class="mt-6 text-lingon" role="alert">{e.message}</p>
	{/await}
</main>
