<!-- The order of the list. The page keeps it in the URL with the filters. -->
<script lang="ts">
	import type { Sort } from './filters';
	import { t } from './lang.svelte';

	let {
		value,
		guest = false,
		onpick
	}: {
		value: Sort;
		/** Logged out: there are no days made. */
		guest?: boolean;
		onpick: (sort: Sort) => void;
	} = $props();
	const options = $derived<[Sort, string][]>([
		['random', t('Random')],
		['newest', t('Newest first')],
		['stars', t('Best rated')],
		['quick', t('Quickest')],
		...(guest ? [] : [['idle', t('Not made for longest')] as [Sort, string]]),
		['title', t('A–Z')]
	]);
</script>

<label class="flex items-center gap-2 text-sm text-steel">
	{t('Order')}
	<select
		name="sort"
		class="input h-11 w-auto py-0 read-only:bg-card"
		{value}
		onchange={(e) => onpick(e.currentTarget.value as Sort)}
	>
		{#each options as [v, text] (v)}<option value={v}>{text}</option>{/each}
	</select>
</label>
