<!-- One recipe in the list: a matchbox label, with its photo or a drawing. -->
<script lang="ts">
	import Clock from '@jis3r/icons/icons/clock';
	import { resolve } from '$app/paths';
	import Cover from './Cover.svelte';
	import { inkOf } from './cover';
	import { t } from './lang.svelte';
	import MovingIcon from './MovingIcon.svelte';
	import { carried } from './opening.svelte';
	import { madeAgo, minutes, nameOf, pictureOf, type ListedRecipe } from './recipes';
	import { recipeParam } from './slug';
	import Stars from './Stars.svelte';
	import Title from './Title.svelte';

	let { recipe: r, everyone = false }: { recipe: ListedRecipe; everyone?: boolean } = $props();
	const total = $derived((r.prep_min ?? 0) + (r.cook_min ?? 0));
	const stars = $derived(everyone ? r.average : r.stars);
	const photo = $derived(pictureOf(r));
</script>

<a
	class="label flex h-full flex-col transition-transform duration-150 ease-out active:scale-97"
	data-ink={inkOf(r.id)}
	href={resolve('/recipes/[id]', { id: recipeParam(r) })}
>
	<span class="label-field" style:view-transition-name={carried(r.id, 'label')}></span>
	<div
		class={['relative aspect-4/3 overflow-hidden rounded-t-lg', !photo && 'p-[1.5%] pt-[4%]']}
		style:view-transition-name={carried(r.id, 'picture')}
		style:view-transition-class={photo && 'photo'}
	>
		<Cover title={r.title} tags={r.tags} {photo} />
	</div>
	<div
		class={[
			'relative flex flex-1 flex-col px-[max(0.9rem,6%)] pb-[max(0.9rem,6%)]',
			photo ? 'pt-3' : 'pt-1.5'
		]}
	>
		<Title text={r.title} size="clamp(1.05rem, 7.6cqi, 1.4rem)" name={carried(r.id, 'title')} />
		<div
			class="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-2.5 text-[0.8125rem] leading-snug sm:text-sm"
			style:view-transition-name={carried(r.id, 'facts')}
		>
			{#if stars}
				<span class="flex items-center gap-1.5">
					<Stars value={stars} size={15} />
					{#if everyone}{stars}{/if}
				</span>
			{/if}
			{#if total}
				<span class="flex items-center gap-1">
					<MovingIcon icon={Clock} size={15} />{minutes(total)}
				</span>
			{/if}
			{#if r.last_cooked}<span>{madeAgo(r.last_cooked)}</span>{/if}
			{#if r.added_by}<span>{t('From {name}', { name: nameOf(r.added_by) })}</span>{/if}
			{#if r.tags.length}
				<span class="hidden w-full truncate sm:block">
					{r.tags.map((tag) => t(tag)).join(', ')}
				</span>
			{/if}
		</div>
	</div>
</a>
