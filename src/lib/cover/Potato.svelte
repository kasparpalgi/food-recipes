<!-- A jacket potato, butter melting in it. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import Steam from './Steam.svelte';
</script>

<Steam y={46} />
<ellipse cx="120" cy="146" rx="78" ry="9" fill="var(--c-ink)" opacity=".12" />
<path
	fill="#a9652f"
	d="M42 104C38 72 78 56 120 56C164 56 202 74 198 106C194 136 160 148 118 148C78 148 46 136 42 104Z"
/>
<path
	class="shade"
	d="M198 106C194 136 160 148 118 148C152 142 174 124 176 78C191 84 200 94 198 106Z"
/>
<g fill="#7d4419">
	<circle cx="66" cy="118" r="2.6" /><circle cx="88" cy="134" r="2.6" /><circle
		cx="124"
		cy="138"
		r="2.6"
	/>
	<circle cx="158" cy="128" r="2.6" /><circle cx="56" cy="96" r="2.2" />
</g>
<path
	fill="#fbe6ac"
	d="M68 92C76 80 92 84 98 74C106 66 134 64 142 74C150 84 168 80 174 92C166 106 150 104 142 114C132 122 108 122 100 114C92 104 76 106 68 92Z"
/>
<path
	fill="none"
	stroke="#e7bd66"
	stroke-width="3"
	stroke-linecap="round"
	d="M80 92H96M146 92H162M104 106L98 112M138 106L144 111M108 78L102 73"
/>
<path
	fill="var(--c-egg)"
	d="M96 92C96 80 144 78 146 92C148 100 142 100 140 106C139 112 132 112 131 106C130 102 124 102 122 106C120 116 110 116 109 107C108 100 96 102 96 92Z"
/>
<g class="wakes" style="--y: 7px; --turn: 9deg; transform-origin: 121px 88px">
	<rect x="104" y="72" width="34" height="22" rx="4" transform="rotate(-8 121 83)" fill="#ffe27a" />
	<rect x="104" y="88" width="34" height="7" rx="3" transform="rotate(-8 121 83)" fill="#e9b02c" />
</g>
<path class="dill" d="M82 84l7 3M156 98l7-3M92 100l5 5M150 82l6-3M128 112l7 2" />
