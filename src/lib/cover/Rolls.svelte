<!-- Dolma, cabbage rolls and wraps on a plate. -->
<svelte:options namespace="svg" />

{#snippet roll()}
	<rect x="-36" y="-17" width="72" height="34" rx="16" fill="#5b9a4b" />
	<path
		fill="none"
		stroke="#9acb78"
		stroke-width="3"
		stroke-linecap="round"
		d="M-25-14C-17-5-17 5-23 14M-8-16C1-6 1 6-6 16M-20-2H-30M-3-1H-14M10-16C18-6 18 6 12 16M14-1H4"
	/>
	<ellipse cx="29" rx="8" ry="14" fill="#9acb78" />
	<ellipse cx="30" rx="5.5" ry="10.5" fill="#a65a2b" />
{/snippet}

<ellipse cx="120" cy="137" rx="86" ry="15" fill="var(--ware)" />
<ellipse cx="120" cy="133" rx="86" ry="15" fill="var(--c-paper)" />
<g transform="translate(82 115) rotate(2)">{@render roll()}</g>
<g transform="translate(155 115) rotate(-3)">{@render roll()}</g>
<g class="wakes" style="--y: -11px; --turn: -9deg; transform-origin: 119px 90px">
	<g transform="translate(119 84) rotate(-2)">{@render roll()}</g>
	<path
		fill="var(--c-paper)"
		d="M88 72C94 62 136 62 144 71C150 80 140 83 136 80C134 90 124 90 123 81C116 86 108 84 107 79C98 84 86 81 88 72Z"
	/>
	<path class="dill" d="M104 72l7 2M122 70l7-2" />
</g>
<g fill="#c22f3f">
	<circle cx="58" cy="137" r="4" /><circle cx="119" cy="139" r="4" />
	<circle cx="130" cy="141" r="3.2" /><circle cx="184" cy="136" r="4" />
</g>
