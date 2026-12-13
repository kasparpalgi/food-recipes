<!-- Stews and porridge: the enamel pot with dots. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import Steam from './Steam.svelte';

	const DOTS = [0, 1, 2].flatMap((row) =>
		[0, 1, 2, 3].slice(row % 2).map((n) => [76 + n * 30 - (row % 2) * 15, 98 + row * 18])
	);
</script>

<Steam y={38} />
<path
	fill="none"
	stroke="var(--c-ink)"
	stroke-width="7"
	stroke-linecap="round"
	d="M60 92H49a9 9 0 0 0 0 18H60M180 92h11a9 9 0 0 1 0 18H180"
/>
<path fill="var(--ware)" d="M59 82H181V130a20 20 0 0 1-20 20H79a20 20 0 0 1-20-20Z" />
{#each DOTS as [cx, cy] (`${cx} ${cy}`)}<circle {cx} {cy} r="4.5" fill="var(--c-paper)" />{/each}
<path class="shade" d="M154 82H181V130a20 20 0 0 1-20 20H142C152 138 156 116 154 82Z" />
<rect x="53" y="77" width="134" height="10" rx="5" fill="var(--c-ink)" />
<g class="wakes" style="--y: -3px; --turn: 7deg; transform-origin: 180px 77px">
	<rect x="110" y="42" width="20" height="14" rx="6" fill="var(--c-ink)" />
	<path fill="var(--ware)" d="M64 77C66 60 92 52 120 52s54 8 56 25Z" />
	<path class="shine" d="M78 70C84 62 98 58 110 57C98 61 90 66 86 72Z" />
</g>
