<!-- A recipe's picture: its photo, or the drawing its title asks for, in the colors of the label
     around it (data-ink). Drawings wake up with the link they are in: lids lift, pans toss. -->
<script lang="ts">
	import type { Component } from 'svelte';
	import { drawingOf, type Bit, type Dish } from './cover';
	import Boat from './cover/Boat.svelte';
	import Bowl from './cover/Bowl.svelte';
	import Cake from './cover/Cake.svelte';
	import Casserole from './cover/Dish.svelte';
	import Fish from './cover/Fish.svelte';
	import Fries from './cover/Fries.svelte';
	import Jar from './cover/Jar.svelte';
	import Pan from './cover/Pan.svelte';
	import Pancakes from './cover/Pancakes.svelte';
	import Pasta from './cover/Pasta.svelte';
	import Pie from './cover/Pie.svelte';
	import Plate from './cover/Plate.svelte';
	import Pot from './cover/Pot.svelte';
	import Potato from './cover/Potato.svelte';
	import Roast from './cover/Roast.svelte';
	import Rolls from './cover/Rolls.svelte';
	import Salad from './cover/Salad.svelte';
	import Sauce from './cover/Sauce.svelte';
	import Skewer from './cover/Skewer.svelte';
	import Toast from './cover/Toast.svelte';
	import { pop } from './motion';

	const DRAWINGS: Record<Dish, unknown> = {
		jar: Jar,
		fries: Fries,
		boat: Boat,
		pancakes: Pancakes,
		bowl: Bowl,
		pasta: Pasta,
		frittata: Pan,
		sauce: Sauce,
		salad: Salad,
		dish: Casserole,
		pie: Pie,
		cake: Cake,
		toast: Toast,
		rolls: Rolls,
		skewer: Skewer,
		fish: Fish,
		plate: Plate,
		potato: Potato,
		pot: Pot,
		pan: Pan,
		roast: Roast
	};

	let {
		title,
		tags = [],
		photo = null,
		awake = false
	}: { title: string; tags?: string[]; photo?: string | null; awake?: boolean } = $props();
	const drawing = $derived(drawingOf(title, tags));
	// Not all of them can be filled with something: those leave `bits` alone.
	const Drawing = $derived(DRAWINGS[drawing.dish] as Component<{ bits: Bit[]; eggs?: boolean }>);
	/** A photo on someone else's site can be gone. */
	let gone = $state<string | null>(null);
</script>

{#if photo && photo !== gone}
	<img src={photo} alt="" loading="lazy" onerror={() => (gone = photo)} />
{:else}
	<!-- Another dish, while the title is being typed, pops up in place of the last one. -->
	{#key drawing.dish}
		<svg viewBox="0 0 240 180" class={{ awake }} aria-hidden="true" in:pop>
			<circle cx="120" cy="92" r="76" fill="var(--disc)" />
			<Drawing bits={drawing.bits} eggs={drawing.dish === 'frittata'} />
		</svg>
	{/key}
{/if}

<style>
	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: scale 400ms var(--ease-out);
	}
	svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
		--awake: 0;
		--c-ink: #232f3e;
		--c-paper: #fffaf2;
		--c-chanterelle: #f5a623;
		--c-rust: #c2660d;
		--c-dill: #4f9a4b;
		--c-butter: #fbe3a0;
		--c-egg: #ffcf4d;
		--c-crust: #b5652a;
		--c-crumb: #f8dfb0;
		--c-glass: #dcf1ec;
		--c-brine: #fbeab9;
		--c-steam: color-mix(in oklab, var(--field) 72%, #232f3e);
	}
	.awake,
	:global(a:is(:focus-visible, :active)) svg {
		--awake: 1;
	}
	@media (hover: hover) {
		:global(a:hover) svg {
			--awake: 1;
		}
		:global(a:hover) img {
			scale: 1.05;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		svg {
			--awake: 0 !important;
		}
	}
	/* A part that moves says where to: --x, --y, --turn, --grow, and --wait to come later. */
	svg :global(.wakes) {
		transform: translate(calc(var(--awake) * var(--x, 0px)), calc(var(--awake) * var(--y, 0px)))
			rotate(calc(var(--awake) * var(--turn, 0deg))) scale(calc(1 + var(--awake) * var(--grow, 0)));
		transition: transform 520ms cubic-bezier(0.34, 1.56, 0.64, 1)
			calc(var(--awake) * var(--wait, 0ms));
	}
	svg :global(.shade) {
		fill: var(--c-ink);
		opacity: 0.16;
	}
	svg :global(.shine) {
		fill: var(--c-paper);
		opacity: 0.55;
	}
	svg :global(.dill) {
		fill: none;
		stroke: var(--c-dill);
		stroke-width: 3.5;
		stroke-linecap: round;
	}
</style>
