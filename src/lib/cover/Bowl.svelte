<!-- Soups. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { Bit as Name } from '../cover';
	import Bit from './Bit.svelte';
	import Steam from './Steam.svelte';

	let { bits }: { bits: Name[] } = $props();
	const fill = $derived(bits.length ? bits : (['carrot', 'herb'] as const));
	const broth = $derived(
		{ beet: '#a3284f', tomato: '#e2603c', pepper: '#e2603c' }[fill[0] as string] ?? '#fbe3a0'
	);
</script>

<Steam x={108} y={52} />
<path fill="var(--ware)" d="M50 88C50 130 82 150 120 150s70-20 70-62Z" />
<path
	fill="var(--c-paper)"
	d="M55 112C56 116 58 120 60 124C78 132 162 132 180 124C182 120 184 116 185 112C166 121 74 121 55 112Z"
/>
<path class="shade" d="M190 88C190 130 158 150 120 150C150 140 166 120 168 88Z" />
<ellipse cx="120" cy="88" rx="70" ry="24" fill="var(--c-paper)" />
<ellipse cx="120" cy="89" rx="60" ry="18" fill={broth} />
<path
	fill="none"
	stroke="var(--c-paper)"
	stroke-width="4"
	stroke-linecap="round"
	d="M74 91C80 82 98 80 106 86C112 91 100 96 92 93"
/>
<g class="wakes" style="--x: -7px; --y: 2px">
	<Bit of={fill[0]} x={116} y={91} size={0.82} turn={-24} />
	<Bit of={fill[1 % fill.length]} x={146} y={88} size={0.7} turn={30} />
</g>
<path class="dill" d="M92 99l8 3M100 78l7-3M132 101l7-1M164 92l5 3" />
<path
	class="wakes"
	style="--turn: -16deg; transform-origin: 160px 90px"
	stroke="var(--c-ink)"
	stroke-width="7"
	stroke-linecap="round"
	d="M164 86L203 40"
/>
