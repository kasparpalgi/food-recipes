<!-- A roast bird with what was around it in the oven. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { Bit as Name } from '../cover';
	import Bit from './Bit.svelte';
	import Steam from './Steam.svelte';

	let { bits }: { bits: Name[] } = $props();
	const fill = $derived(bits.length ? bits : (['potato', 'carrot', 'herb'] as const));
</script>

<Steam x={112} y={50} />
<ellipse cx="120" cy="137" rx="90" ry="17" fill="var(--ware)" />
<ellipse cx="120" cy="132" rx="90" ry="17" fill="var(--c-paper)" />
<g class="wakes" style="--y: -6px; --turn: -4deg; transform-origin: 120px 120px">
	<path
		fill="#c8712a"
		d="M62 112C58 84 84 60 118 60C154 60 182 82 180 110C178 128 154 134 120 134C86 134 64 130 62 112Z"
	/>
	<path fill="#e39a4c" d="M74 98C76 80 96 68 116 68C102 74 90 84 86 100C82 104 75 103 74 98Z" />
	<path
		fill="none"
		stroke="#9c4f17"
		stroke-width="4"
		stroke-linecap="round"
		d="M92 106C98 94 112 92 122 100C126 106 122 114 112 114"
	/>
	<path stroke="var(--c-paper)" stroke-width="9" stroke-linecap="round" d="M172 98L198 80" />
	<circle cx="199" cy="75" r="6" fill="var(--c-paper)" />
	<circle cx="204" cy="83" r="6" fill="var(--c-paper)" />
	<path
		fill="#b25f1f"
		d="M134 122C124 102 140 84 160 86C172 87 182 94 180 102C176 118 148 136 134 122Z"
	/>
	<path
		fill="#e39a4c"
		d="M142 106C144 97 152 93 161 94C153 98 149 104 149 112C145 113 142 110 142 106Z"
	/>
</g>
<Bit of={fill[0]} x={58} y={128} size={1.05} turn={-8} />
<Bit of={fill[1 % fill.length]} x={84} y={136} size={0.95} turn={12} />
<Bit of={fill[2 % fill.length]} x={150} y={138} size={1} turn={-14} />
<Bit of={fill[0]} x={180} y={131} size={0.95} turn={30} />
