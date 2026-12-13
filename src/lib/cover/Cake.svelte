<!-- Cakes and everything sweet. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { Bit as Name } from '../cover';
	import Bit from './Bit.svelte';

	let { bits }: { bits: Name[] } = $props();
	const top = $derived(bits[0] ?? 'berry');
</script>

<path fill="var(--ware)" d="M112 136H128V150H112Z" />
<rect x="90" y="146" width="60" height="8" rx="4" fill="var(--ware)" />
<rect x="46" y="130" width="148" height="10" rx="5" fill="var(--ware)" />
<rect x="62" y="70" width="116" height="62" rx="9" fill="#efc27a" />
<path fill="#c98a3f" d="M62 92H178V98H62Z" opacity=".35" />
<path fill="var(--c-paper)" d="M62 98C82 102 160 94 178 98V108C160 104 82 112 62 108Z" />
<path class="shade" d="M152 70H169a9 9 0 0 1 9 9V123a9 9 0 0 1-9 9H146C152 118 154 94 152 70Z" />
<path
	fill="#7a3d1e"
	d="M56 74C56 62 66 60 76 60H164C174 60 184 62 184 74C184 80 182 82 178 82V88C177 95 167 95 166 88V84C165 80 159 80 158 84V98C157 105 147 105 146 98V86C145 82 137 82 136 86V88C135 95 125 95 124 88V85C123 82 117 82 116 85V102C115 109 105 109 104 102V86C103 82 97 82 96 86V90C95 97 85 97 84 90V84C83 81 77 80 76 84C74 92 62 92 62 82C58 82 56 80 56 74Z"
/>
<path class="shine" d="M66 70C68 64 78 64 92 64C82 67 76 70 74 76C70 77 66 74 66 70Z" />
<g class="wakes" style="--y: -8px"><Bit of={top} x={88} y={52} size={1.1} turn={-12} /></g>
<g class="wakes" style="--y: -13px; --wait: 50ms"><Bit of={top} x={120} y={49} size={1.2} /></g>
<g class="wakes" style="--y: -8px; --wait: 100ms">
	<Bit of={top} x={152} y={52} size={1.1} turn={14} />
</g>
