<!-- One line of the shopping list. All of it is the tick box, which is there but not seen. -->
<script lang="ts">
	import Check from '@jis3r/icons/icons/check';
	import { costOf, type Price } from './cost';
	import { foodName } from './food-names';
	import { lang, t } from './lang.svelte';
	import MovingIcon from './MovingIcon.svelte';
	import { ago, euros } from './prices';
	import type { ShoppingItem } from './shopping';

	let {
		item,
		price,
		onchange
	}: { item: ShoppingItem; price: Price | undefined; onchange: () => void } = $props();
	const cost = $derived(costOf(item.amount, price));
</script>

<label
	class="relative flex min-h-14 items-center gap-3.5 py-2 text-lg select-none has-focus-visible:outline-3 has-focus-visible:outline-ring"
>
	<input
		type="checkbox"
		name="ticked"
		class="absolute inset-0 size-full cursor-pointer opacity-0"
		checked={item.ticked}
		{onchange}
	/>
	<span
		aria-hidden="true"
		class={[
			'grid size-7 shrink-0 place-items-center rounded-full border-2',
			item.ticked ? 'border-saffron bg-saffron' : 'border-steel/50 bg-card'
		]}
	>
		{#if item.ticked}<MovingIcon icon={Check} size={16} strokeWidth={3} animate />{/if}
	</span>
	<span class={['flex-1 leading-snug', item.ticked && 'text-steel line-through']}>
		{foodName(lang.now, item)}
		{#if price?.shop}<span class="block text-sm text-steel">{price.shop}</span>{/if}
	</span>
	<span class={['text-right text-base', item.ticked && 'text-steel']}>
		{item.amount.replace(/\bsome$/, t('some'))}
		{#if cost !== null}
			<span class="block text-sm text-steel">{euros(cost)}</span>
			<span class="block text-xs text-steel/70">{ago(price?.at)}</span>
		{/if}
	</span>
</label>
