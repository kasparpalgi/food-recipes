<!-- The list's order. Logged out there are no days made, so no "longest not made". -->
<script lang="ts">
	import ArrowDownAZ from '@jis3r/icons/icons/arrow-down-a-z';
	import { t } from './lang.svelte';
	import MovingIcon from './MovingIcon.svelte';
	import type { Sort } from './sort';

	let {
		value,
		guest = false,
		onpick
	}: { value: Sort; guest?: boolean; onpick: (s: Sort) => void } = $props();

	const options = $derived(
		(
			[
				['random', t('Random')],
				['new', t('Newest')],
				['stars', t('Best rated')],
				['quick', t('Quickest')],
				['idle', t('Longest not made')],
				['title', t('A–Z')]
			] as [Sort, string][]
		).filter(([s]) => !guest || s !== 'idle')
	);
</script>

<label class="relative flex items-center">
	<span class="sr-only">{t('Sort')}</span>
	<span class="pointer-events-none absolute left-2.5 flex text-steel">
		<MovingIcon icon={ArrowDownAZ} size={16} />
	</span>
	<select
		name="sort"
		class="input h-9.5 w-auto bg-card py-0 pl-8 text-sm"
		{value}
		onchange={(e) => onpick(e.currentTarget.value as Sort)}
	>
		{#each options as [s, text] (s)}<option value={s}>{text}</option>{/each}
	</select>
</label>
