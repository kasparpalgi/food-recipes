<!-- Pickles and preserves. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { Bit as Name } from '../cover';
	import Bit from './Bit.svelte';

	let { bits }: { bits: Name[] } = $props();
	const fill = $derived(
		bits.length > 1 ? bits : bits.length ? [bits[0], 'herb' as const] : (['onion', 'herb'] as const)
	);
	const SPOTS = [
		[93, 126, 1.3, -8],
		[121, 128, 1.2, 12],
		[148, 124, 1.3, 10],
		[106, 98, 1.25, 24],
		[137, 97, 1.3, -16]
	];
</script>

<path
	fill="var(--c-glass)"
	d="M88 52H152V60C164 62 170 70 170 82V132a18 18 0 0 1-18 18H88a18 18 0 0 1-18-18V82C70 70 76 62 88 60Z"
/>
<path fill="var(--c-brine)" d="M77 76H163V131a12 12 0 0 1-12 12H89a12 12 0 0 1-12-12Z" />
<g class="wakes" style="--y: -4px">
	{#each SPOTS as [x, y, size, turn], n (n)}
		<Bit of={fill[n % fill.length]} {x} {y} {size} {turn} />
	{/each}
</g>
<path class="shine" d="M80 84C80 76 84 70 91 68C87 78 86 110 88 134C82 130 80 124 80 116Z" />
<g class="wakes" style="--y: -5px; --turn: 13deg; transform-origin: 160px 50px">
	<rect x="80" y="32" width="80" height="22" rx="6" fill="var(--ware)" />
	<path class="shade" d="M80 46H160V48a6 6 0 0 1-6 6H86a6 6 0 0 1-6-6Z" />
</g>
