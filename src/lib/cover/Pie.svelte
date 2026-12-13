<!-- Pies, quiches and pizza from above, one slice on its way out. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { Bit as Name } from '../cover';
	import Bit from './Bit.svelte';

	let { bits }: { bits: Name[] } = $props();
	const fill = $derived(bits.length ? bits : (['tomato', 'herb'] as const));
	const SPOTS = [
		[92, 80, 0.95, -20],
		[130, 62, 0.85, 16],
		[94, 118, 0.85, -60],
		[152, 110, 0.9, 64]
	];
	const uid = $props.id();
</script>

{#snippet pie()}
	<circle cx="120" cy="92" r="60" fill="var(--c-crust)" />
	<circle
		cx="120"
		cy="92"
		r="60"
		fill="none"
		stroke="var(--c-crust)"
		stroke-width="15"
		stroke-linecap="round"
		pathLength="28"
		stroke-dasharray="0 1"
	/>
	<circle cx="120" cy="92" r="52" fill="var(--c-crumb)" />
	<circle cx="120" cy="92" r="49" fill="var(--c-egg)" />
	{#each SPOTS as [x, y, size, turn], n (n)}
		<Bit of={fill[n % fill.length]} {x} {y} {size} {turn} />
	{/each}
	<path class="dill" d="M116 90l10 5M84 100l7 6M126 108l3 10M104 54l9 1M152 84l7 6M118 132l8-3" />
{/snippet}

<clipPath id="{uid}a"><path d="M120 92H240V-20H0V200L180 196Z" /></clipPath>
<clipPath id="{uid}b"><path d="M120 92H240V200L180 196Z" /></clipPath>
<g clip-path="url(#{uid}a)">{@render pie()}</g>
<g transform="translate(4 2)">
	<g class="wakes" style="--x: 15px; --y: 9px">
		<g clip-path="url(#{uid}b)">{@render pie()}</g>
	</g>
</g>
