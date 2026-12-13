<!-- A bowl of greens. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { Bit as Name } from '../cover';
	import Bit from './Bit.svelte';

	let { bits }: { bits: Name[] } = $props();
	const fill = $derived(bits.length ? bits : (['tomato', 'cucumber', 'onion'] as const));
	const LEAVES = [
		[74, 96, -52, '#5b9a4b'],
		[166, 96, 52, '#5b9a4b'],
		[98, 94, -24, '#7ab55a'],
		[144, 94, 26, '#7ab55a'],
		[121, 92, 2, '#4a8a44']
	] as const;
</script>

{#each LEAVES as [x, y, turn, color], n (n)}
	<g class="wakes" style="--y: {n % 2 ? -5 : -9}px; --wait: {n * 30}ms">
		<g transform="translate({x} {y}) rotate({turn})">
			<path
				fill={color}
				d="M0 8C-10 4-22-2-20-14C-28-20-24-32-16-34C-16-46-6-54 0-54S16-46 16-34C24-32 28-20 20-14C22-2 10 4 0 8Z"
			/>
			<path
				fill="none"
				stroke="#c9e3a1"
				stroke-width="2.6"
				stroke-linecap="round"
				d="M0 4V-40M0-12L-11-22M0-18L11-28"
			/>
		</g>
	</g>
{/each}
<g class="wakes" style="--y: -6px; --wait: 80ms">
	<Bit of={fill[0]} x={92} y={84} size={1.15} turn={-12} />
	<Bit of={fill[1 % fill.length]} x={122} y={80} size={1.2} />
	<Bit of={fill[2 % fill.length]} x={152} y={84} size={1.15} turn={20} />
</g>
<path fill="var(--ware)" d="M46 92H194C194 130 162 150 120 150S46 130 46 92Z" />
<path class="shade" d="M194 92C194 130 162 150 120 150C150 140 168 122 170 92Z" />
<path class="shine" d="M60 104C62 118 70 130 84 138C74 126 70 114 70 104Z" />
<rect x="42" y="87" width="156" height="11" rx="5.5" fill="var(--c-paper)" />
