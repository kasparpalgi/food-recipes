<!-- A sauce boat, about to pour. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { Bit as Name } from '../cover';
	import Bit from './Bit.svelte';

	let { bits }: { bits: Name[] } = $props();
	const fill = $derived(bits.length ? bits : (['herb'] as const));
</script>

<ellipse cx="122" cy="146" rx="66" ry="9" fill="var(--c-paper)" />
<ellipse cx="122" cy="144" rx="44" ry="4.5" fill="var(--c-ink)" opacity=".12" />
<g class="wakes" style="--y: -10px; --turn: -13deg; transform-origin: 122px 110px">
	<path
		fill="none"
		stroke="var(--ware)"
		stroke-width="10"
		stroke-linecap="round"
		d="M174 84C204 62 218 102 172 112"
	/>
	<path fill="var(--ware)" d="M102 128H142L150 143H94Z" />
	<path
		fill="var(--ware)"
		d="M34 62C52 62 62 70 78 72H182C184 112 158 134 122 134C86 134 66 112 60 88C56 76 46 68 34 62Z"
	/>
	<path class="shade" d="M182 72C184 112 158 134 122 134C148 124 160 102 160 72Z" />
	<path class="shine" d="M68 88C70 104 78 116 90 122C82 110 78 98 78 86Z" />
	<ellipse cx="124" cy="73" rx="60" ry="15" fill="var(--c-paper)" />
	<ellipse cx="125" cy="75" rx="52" ry="11" fill="#e9b862" />
	<path fill="#e9b862" d="M34 62C54 60 70 64 86 70L80 78C66 76 50 66 34 62Z" />
	<Bit of={fill[0]} x={112} y={72} size={0.72} turn={-30} />
	<Bit of={fill[1 % fill.length]} x={146} y={74} size={0.66} turn={40} />
	<path class="dill" d="M92 76l7 2M126 82l7-2M164 74l5 2" />
</g>
<path
	class="wakes"
	style="--y: 20px; --x: -6px"
	fill="#e9b862"
	d="M36 72C41 80 43 84 43 88a7 7 0 0 1-14 0C29 84 31 80 36 72Z"
/>
