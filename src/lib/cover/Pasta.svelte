<!-- A nest of spaghetti, from above. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { Bit as Name } from '../cover';
	import Bit from './Bit.svelte';

	let { bits }: { bits: Name[] } = $props();
	const fill = $derived(bits.length ? bits : (['tomato', 'herb'] as const));
	const SPOTS = [
		[96, 76, 1, -24],
		[138, 82, 1.05, 18],
		[112, 116, 0.95, 70]
	];
	const STRANDS = [
		[41, 26, 12],
		[24, 42, 24],
		[38, 20, 78],
		[44, 34, 118],
		[18, 32, 60],
		[30, 14, 152]
	];
</script>

<circle cx="118" cy="94" r="69" fill="var(--ware)" />
<circle cx="118" cy="92" r="69" fill="var(--c-paper)" />
<circle cx="118" cy="92" r="59" fill="none" stroke="var(--ware)" stroke-width="3" />
<g class="wakes" style="--turn: 48deg; transform-origin: 118px 92px">
	<circle cx="118" cy="92" r="46" fill="#eeb63c" />
	<g fill="none" stroke="#fde19a" stroke-width="4.5">
		{#each STRANDS as [rx, ry, turn] (turn)}
			<ellipse transform="translate(118 92) rotate({turn})" {rx} {ry} />
		{/each}
	</g>
	{#each SPOTS as [x, y, size, turn], n (n)}
		<Bit of={fill[n % fill.length]} {x} {y} {size} {turn} />
	{/each}
	<path class="dill" d="M116 58l7 4M86 104l4 7M146 110l-3 7M120 94l8 2" />
</g>
<g
	class="wakes"
	style="--turn: 12deg; transform-origin: 152px 112px"
	fill="none"
	stroke="var(--c-ink)"
	stroke-linecap="round"
>
	<g transform="translate(160 118) rotate(-52)">
		<path stroke-width="7" d="M0 10V60" />
		<path stroke-width="4" d="M-9-18V-6C-9 12 9 12 9-6V-18M0-18V8" />
	</g>
</g>
