<!-- Casseroles and gratins: the baking dish, one spoonful gone. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { Bit as Name } from '../cover';
	import Bit from './Bit.svelte';

	let { bits }: { bits: Name[] } = $props();
	const fill = $derived(bits.length ? bits : (['tomato', 'cheese', 'herb'] as const));
	const SPOTS = [
		[82, 76, 0.95, -16],
		[116, 72, 0.9, 12],
		[96, 108, 0.95, 24],
		[148, 80, 0.95, -8],
		[126, 106, 0.85, -40]
	];
</script>

<rect x="30" y="74" width="180" height="38" rx="15" fill="var(--ware)" />
<path
	class="shade"
	d="M45 74H48V112H45a15 15 0 0 1-15-15V89a15 15 0 0 1 15-15ZM192 74h3a15 15 0 0 1 15 15v8a15 15 0 0 1-15 15h-3Z"
/>
<rect x="44" y="44" width="152" height="98" rx="22" fill="var(--ware)" />
<rect x="54" y="54" width="132" height="78" rx="14" fill="var(--c-egg)" />
<g fill="#d98a2b" opacity=".75">
	<path
		d="M60 66C62 56 80 56 84 62C80 72 64 76 60 66ZM122 58C132 54 144 56 144 62C136 68 122 66 122 58ZM66 118C72 110 86 116 84 124C76 130 64 128 66 118ZM164 62C172 58 180 64 178 74C170 76 162 70 164 62ZM108 120C116 116 124 120 122 128C114 130 106 128 108 120Z"
	/>
</g>
<g class="wakes" style="--grow: 0.05; transform-origin: 116px 92px">
	{#each SPOTS as [x, y, size, turn], n (n)}
		<Bit of={fill[n % fill.length]} {x} {y} {size} {turn} />
	{/each}
</g>
<path class="dill" d="M100 86l7 4M134 64l6 4M76 94l3 7M116 124l7-2" />
<path fill="#8d4a1a" d="M146 132C146 112 162 96 186 94V118a14 14 0 0 1-14 14Z" />
<path fill="#c98a3f" d="M146 132C146 112 162 96 186 94V101C166 103 154 116 153 132Z" />
<g class="wakes" style="--x: 8px; --y: 6px; --turn: 8deg; transform-origin: 176px 124px">
	<path stroke="var(--c-ink)" stroke-width="7" stroke-linecap="round" d="M176 122L214 156" />
	<ellipse cx="168" cy="115" rx="15" ry="11" transform="rotate(42 168 115)" fill="var(--c-ink)" />
</g>
