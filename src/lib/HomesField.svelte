<!-- In the recipe form, for who has several homes: the others that get this recipe too. -->
<script lang="ts">
	import { household } from './homes-state.svelte';
	import { t } from './lang.svelte';

	let { value = $bindable() }: { value: number[] } = $props();
	const others = $derived((household.now?.homes ?? []).filter((h) => h.id !== household.now?.home));
</script>

{#if others.length}
	<fieldset class="md:col-span-2">
		<legend class="text-sm text-steel">{t('Also in')}</legend>
		<div class="flex flex-wrap gap-x-6">
			{#each others as h (h.id)}
				<label class="flex min-h-11 items-center gap-2">
					<input type="checkbox" name="homes" class="size-5" value={h.id} bind:group={value} />
					{h.name}
				</label>
			{/each}
		</div>
	</fieldset>
{/if}
