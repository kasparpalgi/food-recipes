<!-- Stars, 1–5. With onrate it is a picker: tap a star to set, tap the same star to clear. -->
<script lang="ts">
	import Star from '@jis3r/icons/icons/star';
	import { t } from './lang.svelte';

	let {
		value,
		onrate,
		size = 16,
		label = t('Stars')
	}: {
		value: number | null;
		onrate?: (stars: number | null) => void;
		size?: number;
		label?: string;
	} = $props();

	let popped = $state(0);
</script>

{#snippet star(n: number)}
	<span
		aria-hidden="true"
		class={[
			'inline-flex transition-colors duration-200',
			n <= (value ?? 0)
				? 'text-[#c98510] [&_path]:fill-chanterelle'
				: 'text-moss/45 [&_path]:fill-transparent'
		]}
	>
		<Star {size} strokeWidth={1.75} animate={popped === n} />
	</span>
{/snippet}

{#if onrate}
	<div class="flex" role="group" aria-label={label}>
		{#each [1, 2, 3, 4, 5] as n (n)}
			<button
				type="button"
				class="rounded-md p-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
				aria-label={n > 1 ? t('{n} stars', { n }) : t('1 star')}
				aria-pressed={value === n}
				onclick={() => {
					popped = n;
					setTimeout(() => (popped = 0), 650);
					onrate(value === n ? null : n);
				}}
			>
				{@render star(n)}
			</button>
		{/each}
	</div>
{:else if value}
	<span class="inline-flex items-center" role="img" aria-label={t('{n} of 5 stars', { n: value })}>
		{#each [1, 2, 3, 4, 5] as n (n)}{@render star(n)}{/each}
	</span>
{/if}
