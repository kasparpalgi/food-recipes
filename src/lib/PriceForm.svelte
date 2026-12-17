<!-- Which product a food is, where it is bought and for how much. Every recipe with it uses it. -->
<script lang="ts">
	import { untrack } from 'svelte';
	import Button from './Button.svelte';
	import type { Price } from './cost';
	import { household } from './homes-state.svelte';
	import { t } from './lang.svelte';
	import { SHOPS } from './shops';

	let {
		price,
		onsave
	}: {
		price: Price;
		/** Rejects when it could not be saved. */
		onsave: (price: Price) => Promise<void>;
	} = $props();

	// The form starts with what the price was when it was opened.
	const was = untrack(() => price);
	let product = $state(was.product ?? '');
	let shop = $state(was.shop);
	let per = $state(was.per);
	let typed = $state(was.cents === null ? '' : (was.cents / 100).toFixed(2).replace('.', ','));
	let error = $state('');
	let busy = $state(false);

	const set = $derived(SHOPS[household.now?.shops ?? 'ee']);
	/** One chosen before the home changed its shops stays. */
	const shops = $derived(price.shop && !set.includes(price.shop) ? [price.shop, ...set] : set);

	async function save(e: SubmitEvent) {
		e.preventDefault();
		busy = true;
		error = '';
		const euros = typed.replace('€', '').replace(',', '.').trim();
		// What is not a number is sent as it is: the Worker says what is wrong with it.
		const cents = euros ? Math.round(Number(euros) * 100) : null;
		try {
			if (Number.isNaN(cents)) throw new Error(t('Write the price in euros, like 1,99'));
			await onsave({ key: price.key, product, shop, cents, per });
		} catch (err) {
			error = (err as Error).message;
		}
		busy = false;
	}
</script>

<form class="grid grid-cols-2 gap-2 pt-1 pb-3 text-base" onsubmit={save}>
	<label class="caption col-span-2">
		{t('Exact product')}
		<input
			class="input"
			name="product"
			maxlength="80"
			placeholder="Athens"
			autocomplete="off"
			bind:value={product}
		/>
	</label>
	<label class="caption col-span-2">
		{t('Shop')}
		<select class="input read-only:bg-card" name="shop" bind:value={shop}>
			<option value="">–</option>
			{#each shops as s (s)}<option>{s}</option>{/each}
		</select>
	</label>
	<label class="caption">
		{t('Price, €')}
		<input
			class="input"
			name="price"
			inputmode="decimal"
			placeholder="1,99"
			autocomplete="off"
			bind:value={typed}
		/>
	</label>
	<label class="caption">
		{t('For how much')}
		<input class="input" name="per" maxlength="40" autocomplete="off" bind:value={per} />
	</label>
	{#if error}<p class="col-span-2 text-sm text-lingon" role="alert">{error}</p>{/if}
	<Button type="submit" class="col-span-2" disabled={busy}>{t('Save')}</Button>
</form>
