<script lang="ts">
	import { resolve } from '$app/paths';
	import { getRecipe, RecipeForm } from '#lib';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
	const recipe = $derived(getRecipe(Number(params.id)));
</script>

<main class="mx-auto max-w-2xl p-4">
	<a class="text-gray-500" href={resolve('/recipes/[id]', { id: params.id })}>← Back</a>
	<h1 class="mt-2 text-2xl font-semibold">Edit recipe</h1>
	{#await recipe}
		<p class="mt-6 text-gray-500">Loading…</p>
	{:then r}
		{#key r.id}<RecipeForm recipe={r} />{/key}
	{:catch e}
		<p class="mt-6 text-red-600">{(e).message}</p>
	{/await}
</main>
