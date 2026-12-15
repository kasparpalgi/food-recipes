<!-- One suggested dish: mine opens the recipe, one from the web opens its page and can be imported. -->
<script lang="ts">
	import Download from '@jis3r/icons/icons/download';
	import { resolve } from '$app/paths';
	import Button from './Button.svelte';
	import { t } from './lang.svelte';
	import MovingIcon from './MovingIcon.svelte';
	import { minutes } from './recipes';
	import { recipeParam } from './slug';
	import type { Found, Mine } from './suggest';

	let { dish }: { dish: Mine | Found } = $props();
	const mine = $derived('id' in dish ? dish : null);
	const found = $derived('url' in dish ? dish : null);
</script>

<article class="flex gap-4 py-4">
	{#if found?.image}
		<img src={found.image} alt="" class="size-20 shrink-0 rounded-md object-cover" loading="lazy" />
	{/if}
	<div class="min-w-0 flex-1">
		<h3 class="font-display text-xl leading-snug">
			{#if mine}
				<a
					class="underline-offset-4 hover:underline"
					href={resolve('/recipes/[id]', { id: recipeParam(mine) })}
				>
					{mine.title}
				</a>
				{#if mine.minutes}<span class="text-base font-normal text-steel">
						· {minutes(mine.minutes)}
					</span>{/if}
			{:else if found}
				<!-- eslint-disable svelte/no-navigation-without-resolve -- external link -->
				<a
					class="underline-offset-4 hover:underline"
					href={found.url}
					target="_blank"
					rel="noreferrer"
				>
					{found.title}
				</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			{/if}
		</h3>
		{#if dish.why}<p class="mt-0.5 text-pretty">{dish.why}</p>{/if}
		<p class="mt-1 text-sm text-steel">
			{#if mine?.uses.length}{t('Uses up: {foods}', { foods: mine.uses.join(', ') })}.{/if}
			{dish.missing.length
				? t('Missing: {foods}', { foods: dish.missing.join(', ') })
				: t('You have everything.')}
		</p>
		{#if found}
			<Button
				variant="outline"
				class="mt-2 bg-card"
				href={`${resolve('/recipes/new')}?url=${encodeURIComponent(found.url)}`}
			>
				<MovingIcon icon={Download} />{t('Import')}
			</Button>
		{/if}
	</div>
</article>
