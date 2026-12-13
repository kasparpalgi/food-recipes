<!-- Bread with something good melted on it. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { Bit as Name } from '../cover';
	import Bit from './Bit.svelte';

	let { bits }: { bits: Name[] } = $props();
	const fill = $derived(bits.length ? bits : (['tomato', 'herb'] as const));
</script>

<g class="wakes" style="--y: -9px; --turn: -5deg; transform-origin: 120px 150px">
	<path
		fill="var(--c-crust)"
		d="M70 76C52 72 50 46 72 40C92 34 148 34 168 40C190 46 188 72 170 76V138a12 12 0 0 1-12 12H82a12 12 0 0 1-12-12Z"
	/>
	<path
		fill="var(--c-crumb)"
		d="M78 70C64 66 62 52 78 48C96 43 144 43 162 48C178 52 176 66 162 70V136a6 6 0 0 1-6 6H84a6 6 0 0 1-6-6Z"
	/>
	<path
		fill="var(--c-egg)"
		d="M76 66C70 58 78 52 88 52C106 48 138 48 154 52C166 54 168 62 162 70V96C162 106 152 106 151 97C150 92 143 92 143 98V112C143 121 131 121 130 112V104C129 98 121 98 120 104V106C119 114 108 114 107 106V100C106 94 98 94 97 100V120C96 128 85 128 84 120V82C80 80 78 72 76 66Z"
	/>
	<Bit of={fill[0]} x={102} y={80} size={1.12} turn={-18} />
	<Bit of={fill[1 % fill.length]} x={141} y={78} size={1.15} turn={14} />
	<Bit of={fill[2 % fill.length]} x={122} y={116} size={1.05} turn={-6} />
	<path class="dill" d="M118 58l6 5M88 60l-3 7M152 112l5 6M96 132l8 2M152 60l5 4" />
</g>
