<!-- Three wisps above (x, y), rising when the drawing wakes. -->
<svelte:options namespace="svg" />

<script lang="ts">
	let { x = 120, y = 40 }: { x?: number; y?: number } = $props();
</script>

<g
	transform="translate({x} {y})"
	fill="none"
	stroke="var(--c-steam)"
	stroke-width="5"
	stroke-linecap="round"
>
	<path class="wakes" style="--y: -5px" d="M-20 0C-28-9-12-15-20-26" />
	<path class="wakes" style="--y: -9px; --wait: 60ms" d="M0-4C-9-14 9-21 0-34" />
	<path class="wakes" style="--y: -6px; --wait: 110ms" d="M20 0C12-9 28-15 20-26" />
</g>
