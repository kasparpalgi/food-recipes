<!-- One line of the shopping list. All of it is the tick box, which is there but not seen. -->
<script lang="ts">
	import Check from '@jis3r/icons/icons/check';
	import { foodName } from './food-names';
	import { lang, t } from './lang.svelte';
	import MovingIcon from './MovingIcon.svelte';
	import type { ShoppingItem } from './shopping';

	let { item, onchange }: { item: ShoppingItem; onchange: () => void } = $props();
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
			item.ticked ? 'border-chanterelle bg-chanterelle' : 'border-moss/50 bg-card'
		]}
	>
		{#if item.ticked}<MovingIcon icon={Check} size={16} strokeWidth={3} animate />{/if}
	</span>
	<span class={['flex-1 leading-snug', item.ticked && 'text-moss line-through']}>
		{foodName(lang.now, item)}
	</span>
	<span class={['text-right text-base', item.ticked && 'text-moss']}>
		{item.amount.replace(/\bsome$/, t('some'))}
	</span>
</label>
