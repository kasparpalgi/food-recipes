<!-- A whole fish on an oval plate. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import Bit from './Bit.svelte';
</script>

<ellipse cx="120" cy="106" rx="94" ry="46" fill="var(--ware)" />
<ellipse cx="120" cy="102" rx="94" ry="46" fill="var(--c-paper)" />
<ellipse cx="120" cy="102" rx="82" ry="37" fill="none" stroke="var(--ware)" stroke-width="2.5" />
<Bit of="lemon" x={92} y={126} size={1.05} />
<Bit of="lemon" x={116} y={130} size={1.05} turn={20} />
<Bit of="herb" x={142} y={128} size={1.2} turn={-20} />
<g class="wakes" style="--y: -9px; --turn: -7deg; transform-origin: 120px 92px">
	<path fill="#5f8ca8" d="M104 70C112 52 134 50 146 62C138 66 130 72 126 78Z" />
	<path
		fill="#7fa9c2"
		d="M44 96C58 72 92 62 122 68C142 72 156 80 166 88C176 82 186 72 196 66C194 82 194 108 200 124C188 118 176 110 166 102C150 118 124 126 98 124C72 122 52 112 44 96Z"
	/>
	<path
		fill="#d3e4ec"
		d="M52 104C70 110 120 114 162 100C148 116 124 126 98 124C78 122 62 115 52 104Z"
	/>
	<path
		fill="none"
		stroke="#4f7c98"
		stroke-width="3"
		stroke-linecap="round"
		d="M78 78C86 88 86 104 78 114M104 84a9 9 0 0 1 0 13M122 82a9 9 0 0 1 0 13M140 84a8 8 0 0 1 0 12M113 96a8 8 0 0 1 0 11M131 95a8 8 0 0 1 0 11"
	/>
	<circle cx="63" cy="91" r="5" fill="var(--c-paper)" /><circle
		cx="62"
		cy="91"
		r="2.8"
		fill="var(--c-ink)"
	/>
</g>
