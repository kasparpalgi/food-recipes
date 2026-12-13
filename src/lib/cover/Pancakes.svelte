<!-- A stack of pancakes with berries. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { Bit as Name } from '../cover';
	import Bit from './Bit.svelte';

	let { bits }: { bits: Name[] } = $props();
	const top = $derived(bits[0] ?? 'berry');
	/** x, width and how far each lifts, from the bottom up. */
	const STACK = [
		[58, 124, 0],
		[64, 114, -3],
		[60, 120, -7],
		[66, 108, -12]
	];
</script>

<ellipse cx="120" cy="143" rx="88" ry="12" fill="var(--ware)" />
<ellipse cx="120" cy="139" rx="88" ry="12" fill="var(--c-paper)" />
{#each STACK as [x, width, lift], n (n)}
	<g class="wakes" style="--y: {lift}px; --wait: {n * 30}ms">
		<rect {x} y={122 - n * 16} {width} height="18" rx="9" fill="#c8782c" />
		<rect {x} y={120 - n * 16} {width} height="13" rx="6.5" fill="#f0b45f" />
	</g>
{/each}
<g class="wakes" style="--y: -13px; --wait: 90ms">
	<path
		fill="#a8243c"
		d="M74 74C82 64 158 64 166 74C168 80 162 82 160 80V94C159 101 149 101 148 94V84C147 80 141 80 140 85V104C139 111 129 111 128 104V84H108V92C107 99 97 99 96 92V83C90 80 72 82 74 74Z"
	/>
	<path
		fill="none"
		stroke="#e0788a"
		stroke-width="3"
		stroke-linecap="round"
		d="M88 73C96 70 106 69 114 69"
	/>
	<Bit of={top} x={108} y={63} size={1.1} turn={-10} />
	<Bit of={top} x={134} y={62} size={1.15} turn={14} />
</g>
