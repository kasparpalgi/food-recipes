<script lang="ts">
	import { resolve } from '$app/paths';
	import { getRecipe, RecipeForm, t } from '#lib';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
	const recipe = $derived(getRecipe(Number(params.id)));
</script>

<main class="mx-auto max-w-2xl px-4 pt-4 pb-12">
	<a class="text-moss" href={resolve('/recipes/[id]', { id: params.id })}>← {t('Back')}</a>
	<h1 class="mt-2 text-4xl">{t('Edit recipe')}</h1>
	{#await recipe}
		<p class="mt-6 text-moss">{t('Loading…')}</p>
	{:then r}
		{#key r.id}<RecipeForm recipe={r} />{/key}
	{:catch e}
		<p class="mt-6 text-lingon">{(e).message}</p>
	{/await}
</main>
