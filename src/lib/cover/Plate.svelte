<!-- Risotto and rice, and every dish the titles say nothing about. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { Bit as Name } from '../cover';
	import Bit from './Bit.svelte';

	let { bits }: { bits: Name[] } = $props();
	const fill = $derived(bits.length ? bits : (['tomato', 'herb'] as const));
	const SPOTS = [
		[100, 76, 1.05, -18],
		[142, 84, 1.1, 22],
		[112, 112, 1, -50]
	];
</script>

<!-- Fork and knife in the label's own text color: they lie on its ink. -->
<g fill="none" stroke="var(--on)" stroke-linecap="round">
	<g class="wakes" style="--turn: -7deg; transform-origin: 32px 146px">
		<path stroke-width="6" d="M32 88V146" />
		<path stroke-width="3.5" d="M24 44V66C24 80 40 80 40 66V44M32 44V88" />
	</g>
	<g class="wakes" style="--turn: 7deg; transform-origin: 208px 146px">
		<path stroke-width="6" d="M208 92V146" />
		<path fill="var(--on)" stroke-width="3" d="M207 42C198 52 198 76 203 92H208V42Z" />
	</g>
</g>
<circle cx="120" cy="94" r="69" fill="var(--ware)" />
<circle cx="120" cy="92" r="69" fill="var(--c-paper)" />
<circle cx="120" cy="92" r="58" fill="none" stroke="var(--ware)" stroke-width="3" />
<g class="wakes" style="--turn: 10deg; --grow: 0.04; transform-origin: 120px 92px">
	<path
		fill="#f2cf83"
		d="M76 96C70 74 88 52 114 50C142 46 168 64 168 90C170 116 148 134 122 134C98 136 80 120 76 96Z"
	/>
	<path
		fill="none"
		stroke="#fff3cf"
		stroke-width="5"
		stroke-linecap="round"
		d="M90 92l5 4M98 60l5-3M122 62l6 2M120 88l5-4M128 104l6 2M148 106l3-5M152 70l5 4M96 112l-2-5M132 124l6-2M108 126l-5-2M118 74l-5 2M84 78l3-5M160 92l2 5"
	/>
	{#each SPOTS as [x, y, size, turn], n (n)}
		<Bit of={fill[n % fill.length]} {x} {y} {size} {turn} />
	{/each}
	<path class="dill" d="M122 98l8 2M92 92l-5 6M134 60l7 4M140 114l6-4" />
</g>
