<!-- In the open home's panel: the shops its foods are bought from. -->
<script lang="ts">
	import { household, setShops } from './homes-state.svelte';
	import { t } from './lang.svelte';
	import { SHOPS, type ShopSet } from './shops';

	let { disabled, onpick }: { disabled: boolean; onpick: (call: Promise<void>) => void } = $props();
</script>

<fieldset class="mt-4" {disabled}>
	<legend class="text-sm text-steel">{t('Shops')}</legend>
	{#each Object.entries(SHOPS) as [set, names] (set)}
		<label class="flex min-h-11 items-center gap-3 py-1.5 leading-snug">
			<input
				type="radio"
				name="shops"
				class="size-5 shrink-0"
				checked={household.now?.shops === set}
				onchange={() => onpick(setShops(set as ShopSet))}
			/>
			{names.join(', ')}
		</label>
	{/each}
</fieldset>
