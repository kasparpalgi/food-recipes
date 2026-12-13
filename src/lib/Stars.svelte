<!-- Stars, 1–5. With onrate it is a picker: tap a star to set, tap the same star to clear.
     On a label they are in the color of its text. -->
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

	/** Set just now: the stars up to here jump, one after the other. */
	let popped = $state(0);
	let timer: ReturnType<typeof setTimeout>;
	function rate(n: number) {
		const stars = value === n ? null : n;
		clearTimeout(timer);
		popped = stars ?? 0;
		timer = setTimeout(() => (popped = 0), 900);
		onrate?.(stars);
	}
</script>

{#snippet star(n: number)}
	<span
		aria-hidden="true"
		class={['star pointer-events-none inline-flex', n <= (value ?? 0) && 'on']}
		style:--wait="{n * 45}ms"
	>
		<Star {size} strokeWidth={1.75} animate={n <= popped} class="flex" />
	</span>
{/snippet}

{#if onrate}
	<div class="-ml-1 flex" role="group" aria-label={label}>
		{#each [1, 2, 3, 4, 5] as n (n)}
			<button
				type="button"
				class="rounded-md p-1 transition-transform active:scale-90"
				aria-label={n > 1 ? t('{n} stars', { n }) : t('1 star')}
				aria-pressed={value === n}
				onclick={() => rate(n)}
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

<style>
	.star {
		color: color-mix(in oklab, currentColor 55%, transparent);
	}
	.star :global(path) {
		fill: transparent;
		transition: fill 200ms var(--wait);
	}
	.star :global(g) {
		animation-delay: var(--wait);
	}
	.on {
		color: var(--on, #a8690a);
	}
	.on :global(path) {
		fill: var(--on, var(--chanterelle));
	}
</style>
