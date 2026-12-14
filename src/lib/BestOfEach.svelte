<!-- Each category with its best-rated recipe, and a button that shows all of that category. -->
<script lang="ts">
	import { bestOfEach } from './best';
	import Button from './Button.svelte';
	import { t } from './lang.svelte';
	import RecipeCard from './RecipeCard.svelte';
	import type { ListedRecipe } from './recipes';

	let {
		list,
		everyone,
		onpick
	}: { list: ListedRecipe[]; everyone: boolean; onpick: (category: string) => void } = $props();
	const groups = $derived(bestOfEach(list, everyone));
</script>

<ul class="mt-2 grid gap-3 min-[22rem]:grid-cols-2 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
	{#each groups as g (g.category.toLowerCase())}
		<li class="flex flex-col gap-2">
			<h2 class="truncate text-xl">{g.category || t('No category')}</h2>
			<div class="flex-1"><RecipeCard recipe={g.best} {everyone} /></div>
			{#if g.category && g.count > 1}
				<Button variant="outline" class="bg-card" onclick={() => onpick(g.category)}>
					{t('Show all ({n})', { n: g.count })}
				</Button>
			{/if}
		</li>
	{/each}
</ul>
