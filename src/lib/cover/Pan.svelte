<!-- Anything fried, from above; with eggs it is a frittata. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { Bit as Name } from '../cover';
	import Bit from './Bit.svelte';

	let { bits, eggs = false }: { bits: Name[]; eggs?: boolean } = $props();
	const fill = $derived(bits.length ? bits : (['potato', 'onion'] as const));
	const SPOTS = [
		[92, 72, 1.3, -28],
		[134, 66, 1.25, 22],
		[150, 102, 1.3, 8],
		[114, 98, 1.3, 64],
		[80, 112, 1.2, -50],
		[122, 130, 1.3, 14]
	];
</script>

<g class="wakes" style="--turn: 5deg; transform-origin: 208px 162px">
	<path stroke="var(--c-ink)" stroke-width="17" stroke-linecap="round" d="M160 128L208 162" />
	<circle cx="114" cy="92" r="66" fill="var(--c-ink)" />
	<circle cx="114" cy="92" r="57" fill="#31493d" />
	<g class="wakes" style="--turn: -34deg; transform-origin: 114px 94px">
		{#if eggs}
			<path
				fill="var(--c-egg)"
				d="M114 42C140 40 164 62 164 90C166 120 142 142 114 142C84 143 63 120 64 92C63 64 86 43 114 42Z"
			/>
			<path class="shine" d="M80 70C92 52 116 48 130 54C112 58 94 66 84 88C80 86 78 78 80 70Z" />
		{/if}
		{#each SPOTS as [x, y, size, turn], n (n)}
			<Bit of={fill[n % fill.length]} {x} {y} {size} {turn} />
		{/each}
		<path class="dill" d="M110 70l8 4M74 88l5 7M132 88l8-3M96 124l7 4M146 124l5-5" />
	</g>
</g>
