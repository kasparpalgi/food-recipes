<!-- A recipe's ingredients, for as many as are coming; from here to the shopping list and the week. -->
<script lang="ts">
	import Minus from '@jis3r/icons/icons/minus';
	import Plus from '@jis3r/icons/icons/plus';
	import { scaleAmount } from './amounts';
	import { t } from './lang.svelte';
	import { roll } from './motion';
	import MovingIcon from './MovingIcon.svelte';
	import PlanAndShop from './PlanAndShop.svelte';
	import type { Recipe } from './recipes';

	let { recipe: r }: { recipe: Recipe } = $props();
	let chosen = $state<number | null>(null);
	const base = $derived(r.servings ?? 0);
	const servings = $derived(chosen ?? base);
	const factor = $derived(base && servings ? servings / base : 1);
	const round =
		'grid size-11 place-items-center rounded-full bg-tint transition active:scale-90 disabled:opacity-40';
</script>

<section class="rounded-lg border bg-card p-5 md:p-6">
	<h2 class="text-2xl">{t('Ingredients')}</h2>
	{#if base}
		<div class="mt-3 flex items-center gap-1">
			<button
				class={round}
				aria-label={t('Fewer servings')}
				disabled={servings <= 1}
				onclick={() => (chosen = servings - 1)}
			>
				<MovingIcon icon={Minus} />
			</button>
			<span class="grid min-w-32 justify-items-center overflow-hidden tabular-nums" role="status">
				{#key servings}
					<span class="col-start-1 row-start-1" in:roll out:roll>
						{servings === 1 ? t('1 serving') : t('{n} servings', { n: servings })}
					</span>
				{/key}
			</span>
			<button class={round} aria-label={t('More servings')} onclick={() => (chosen = servings + 1)}>
				<MovingIcon icon={Plus} />
			</button>
		</div>
	{/if}

	<ul class="mt-4 grid grid-cols-[auto_1fr] gap-x-3 divide-y">
		{#each r.ingredients as i, n (n)}
			{@const amount = [scaleAmount(i.amount, factor), i.unit].filter(Boolean).join(' ')}
			<li class="col-span-2 grid grid-cols-subgrid py-2 leading-snug">
				<span class="grid justify-items-end overflow-hidden font-semibold">
					{#key amount}
						<span class="col-start-1 row-start-1" in:roll out:roll>{amount}</span>
					{/key}
				</span>
				<span>
					{i.food}
					{#if i.note}<span class="text-moss">({i.note})</span>{/if}
				</span>
			</li>
		{/each}
	</ul>
	{#key r.id}<PlanAndShop id={r.id} servings={base ? servings : null} />{/key}
</section>
