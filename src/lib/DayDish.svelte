<!-- A dish on a day, planned or made: its label, lying down on a phone and standing on the board
     of a big screen. Only a planned one can be taken off. -->
<script lang="ts">
	import Check from '@jis3r/icons/icons/check';
	import X from '@jis3r/icons/icons/x';
	import { resolve } from '$app/paths';
	import Cover from './Cover.svelte';
	import { inkOf } from './cover';
	import { t } from './lang.svelte';
	import MovingIcon from './MovingIcon.svelte';
	import { weekday, type Planned } from './plan';
	import { pictureOf, type ListedRecipe } from './recipes';
	import { recipeParam } from './slug';
	import Title from './Title.svelte';

	let {
		dish,
		recipe,
		disabled,
		onremove
	}: {
		dish: Planned;
		/** For its picture and tags. */
		recipe?: ListedRecipe;
		disabled: boolean;
		onremove: (id: number) => void;
	} = $props();
</script>

<div class="label" data-ink={inkOf(dish.recipe_id)}>
	<span class="label-field"></span>
	<a
		class={[
			'relative flex items-center gap-3 p-3 transition-transform duration-150 active:scale-97 lg:flex-col lg:items-stretch lg:gap-1 lg:p-2.5 xl:p-3.5',
			dish.id !== null && 'pr-12'
		]}
		href={resolve('/recipes/[id]', { id: recipeParam({ id: dish.recipe_id, title: dish.title }) })}
	>
		<span
			class="aspect-4/3 w-[32%] max-w-21 shrink-0 overflow-hidden rounded-sm lg:w-full lg:max-w-none"
		>
			<Cover title={dish.title} tags={recipe?.tags} photo={recipe ? pictureOf(recipe) : null} />
		</span>
		<div class="min-w-0 flex-1">
			<Title tag="h3" text={dish.title} size="1.125rem" />
			{#if dish.servings}
				<span class="mt-1 block text-sm">
					{dish.servings === 1 ? t('1 serving') : t('{n} servings', { n: dish.servings })}
				</span>
			{/if}
			{#if dish.made}
				<span class="mt-1 flex items-center gap-1.5 text-sm font-semibold">
					<span class="grid size-5 place-items-center rounded-full bg-saffron text-navy">
						<MovingIcon icon={Check} size={12} strokeWidth={3} />
					</span>
					{t('Made')}
				</span>
			{/if}
		</div>
	</a>
	{#if dish.id !== null}
		{@const id = dish.id}
		<button
			class="absolute top-1/2 right-2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-field transition hover:bg-on hover:text-field active:scale-90 lg:top-2 lg:size-8 lg:translate-y-0"
			aria-label={t('Take off {day}: {name}', { day: weekday(dish.day), name: dish.title })}
			{disabled}
			onclick={() => onremove(id)}
		>
			<MovingIcon icon={X} size={16} />
		</button>
	{/if}
</div>
