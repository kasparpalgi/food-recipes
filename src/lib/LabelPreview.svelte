<!-- Beside the recipe form: the label as the list will show it. Its drawing follows the title. -->
<script lang="ts">
	import { t } from './lang.svelte';
	import RecipeCard from './RecipeCard.svelte';
	import type { Recipe } from './recipes';
	import { readTags } from './tags';

	let {
		recipe: r,
		f,
		images
	}: {
		recipe?: Recipe;
		f: {
			title: string;
			tags: string;
			prep_min: number | null;
			cook_min: number | null;
			image_url: string;
		};
		images: { added: File[]; removed: number[] };
	} = $props();

	/** The first new picture, as a local address. */
	let local = $state<string | null>(null);
	$effect(() => {
		if (!images.added.length) return;
		const url = URL.createObjectURL(images.added[0]);
		local = url;
		return () => {
			URL.revokeObjectURL(url);
			local = null;
		};
	});
</script>

<!-- Only to look at: here it leads nowhere. -->
<div inert>
	<RecipeCard
		recipe={{
			id: r?.id ?? 0,
			title: f.title || t('New recipe'),
			category: '',
			category_name: null,
			prep_min: f.prep_min,
			cook_min: f.cook_min,
			tags: readTags(f.tags),
			stars: r?.stars ?? null,
			average: null,
			added_by: null,
			last_cooked: r?.last_cooked ?? null,
			image_key:
				r?.images.find((i) => i.step === null && !images.removed.includes(i.id))?.key ?? null,
			image_url: local ?? (f.image_url || null)
		}}
	/>
</div>
