<!-- Beside an ingredient: what it costs, which product and from what shop. Opens the form to change that. -->
<script lang="ts">
	import type { Price } from './cost';
	import { t } from './lang.svelte';
	import { ago, euros } from './prices';

	let {
		name,
		price,
		cost,
		open,
		onclick
	}: {
		name: string;
		price: Price | undefined;
		/** In cents, for the amount shown; null when it can't be told. */
		cost: number | null;
		open: boolean;
		onclick: () => void;
	} = $props();
</script>

<button
	type="button"
	class="-my-2 min-h-11 text-right text-sm leading-tight"
	aria-label={t('Price and shop: {name}', { name })}
	aria-expanded={open}
	{onclick}
>
	{#if cost !== null}
		<span class="block font-semibold">{euros(cost)}</span>
	{:else if price && price.cents !== null}
		<span class="block">{euros(price.cents)} / {price.per}</span>
	{:else if !price}
		<span class="text-steel underline decoration-dotted underline-offset-4">{t('Add price')}</span>
	{/if}
	{#if price?.product || price?.shop}
		<span class="block text-steel">{[price.product, price.shop].filter(Boolean).join(' · ')}</span>
	{/if}
	{#if price?.cents != null}<span class="block text-xs text-steel/70">{ago(price.at)}</span>{/if}
</button>
