<!-- One piece of food, about 26 across, around (x, y): what the drawings are filled with. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { Bit } from '../cover';

	let {
		of,
		x = 0,
		y = 0,
		size = 1,
		turn = 0
	}: { of: Bit; x?: number; y?: number; size?: number; turn?: number } = $props();
	/** Evenly round the middle, for segments and seeds. */
	const round = (n: number) => Array.from({ length: n }, (_, i) => (i * 360) / n);
</script>

<g transform="translate({x} {y}) rotate({turn}) scale({size})">
	{#if of === 'chanterelle'}
		<g transform="translate(0 16) scale(.52)">
			<path
				fill="var(--c-chanterelle)"
				d="M-29-49C-31-57-21-62-13-58C-7-63 6-63 12-58C20-62 31-57 29-48C28-40 17-36 11-28C6-21 7-11 9-2C10 3-10 3-9-2C-7-11-7-21-12-28C-18-36-28-40-29-49Z"
			/>
			<path
				fill="none"
				stroke="var(--c-rust)"
				stroke-width="2.6"
				stroke-linecap="round"
				d="M-19-42C-10-36-5-28-3-12M-9-45C-5-38-1-30 0-18M10-45C6-38 4-30 3-18M20-42C12-36 8-29 6-14"
			/>
			<path
				fill="var(--c-butter)"
				opacity=".6"
				d="M-22-52C-18-57-14-54-10-55C-4-59 4-59 9-55C14-55 19-56 22-51C12-47-12-47-22-52Z"
			/>
		</g>
	{:else if of === 'lemon'}
		<circle r="13" fill="#f4c21f" /><circle r="10.6" fill="#fff4bd" />
		{#each round(7) as deg (deg)}
			<path transform="rotate({deg})" fill="#f8d64a" d="M0-1.4L-3-8.2C-1.4-9.6 1.4-9.6 3-8.2Z" />
		{/each}
	{:else if of === 'cucumber'}
		<circle r="12.5" fill="#3f8a45" /><circle r="10" fill="#d5eaa9" />
		{#each round(6) as deg (deg)}
			<ellipse transform="rotate({deg})" cy="-5" rx="1.3" ry="2.5" fill="#8fbf6a" />
		{/each}
	{:else if of === 'tomato'}
		<circle r="12" fill="#d4452c" /><circle r="9.4" fill="#f08a72" />
		{#each round(4) as deg (deg)}
			<ellipse transform="rotate({deg})" cy="-5" rx="3" ry="3.4" fill="#d4452c" />
		{/each}
	{:else if of === 'carrot'}
		<circle r="11" fill="#ec7a1f" /><circle r="5.5" fill="#f9a64f" />
	{:else if of === 'beet'}
		<circle r="12" fill="#8c1d45" />
		<circle r="7.5" fill="none" stroke="#c2557b" stroke-width="1.8" />
	{:else if of === 'onion'}
		<g fill="none" stroke="#a4517f">
			<ellipse rx="12" ry="10.5" stroke-width="3" />
			<ellipse rx="6.6" ry="5.4" stroke-width="2.2" stroke="#d9a3c3" />
		</g>
	{:else if of === 'apple'}
		<path fill="#d4452c" d="M0-9C-9-15-15-7-13 2C-11 11-4 13 0 11C4 13 11 11 13 2C15-7 9-15 0-9Z" />
		<path fill="#fff6dc" d="M0-6C-7-11-11-5-10 2C-8 9-3 10 0 8C3 10 8 9 10 2C11-5 7-11 0-6Z" />
		<path fill="#6b3a1c" d="M-3-1C-5 1-4 4-2 5C-1 3-1 0-3-1ZM3-1C5 1 4 4 2 5C1 3 1 0 3-1Z" />
	{:else if of === 'juniper'}
		<path
			fill="none"
			stroke="var(--c-dill)"
			stroke-width="2.4"
			stroke-linecap="round"
			d="M-12-9L9-3M-7-8l-1-5M-1-6l0-6M4-4l3-5"
		/>
		<g fill="#2c3f7a"><circle cx="-6" cy="1" r="6" /><circle cx="6" cy="4" r="6" /></g>
		<g fill="#8ea0d6"><circle cx="-8" cy="-1" r="1.6" /><circle cx="4" cy="2" r="1.6" /></g>
	{:else if of === 'olive'}
		<ellipse rx="11" ry="8" fill="#75912c" /><ellipse cx="5.5" rx="3" ry="3.6" fill="#d4452c" />
		<path
			fill="none"
			stroke="#b9cf6f"
			stroke-width="2"
			stroke-linecap="round"
			d="M-7-2C-5-5-2-5 0-5"
		/>
	{:else if of === 'potato'}
		<path fill="#d79f4a" d="M-13 1C-14-8-4-11 4-10C12-9 15-3 13 3C11 10 2 10-4 9C-9 8-12 6-13 1Z" />
		<path fill="#f3cf7c" d="M-10 0C-10-6-3-8 3-7C9-6 11-2 10 2C8 7 1 7-3 6C-7 5-10 4-10 0Z" />
	{:else if of === 'pepper'}
		<path
			fill="none"
			stroke="#d4452c"
			stroke-width="4"
			stroke-linejoin="round"
			d="M-2-9C-9-12-13-5-10 0C-13 6-6 11 0 8C7 11 13 5 10-1C12-7 4-12-2-9Z"
		/>
	{:else if of === 'egg'}
		<ellipse rx="13" ry="10.5" fill="var(--c-paper)" /><circle cx="1" r="5.6" fill="#f39a1e" />
	{:else if of === 'berry'}
		<path fill="var(--c-dill)" d="M-3-4C-7-13 3-15 7-11C4-5 0-4-3-4Z" />
		<g fill="#c22f3f"><circle cx="-5" cy="3" r="6.4" /><circle cx="6" cy="2" r="6.4" /></g>
		<g fill="#f3a7a5"><circle cx="-7" cy="1" r="1.7" /><circle cx="4" r="1.7" /></g>
	{:else if of === 'cheese'}
		<path fill="var(--c-egg)" d="M-12 7L9-9C13-5 13 2 12 7Z" />
		<path fill="#d99a1b" d="M-12 7H12V9.5C12 11 11 12 9.5 12H-9.500C-11 12-12 11-12 9.500Z" />
		<g fill="#d99a1b"><circle cx="1" cy="3" r="2" /><circle cx="7" cy="-1" r="1.7" /></g>
	{:else}
		<path fill="var(--c-dill)" d="M-12 4C-10-8 4-11 12-7C9 5-3 10-12 4Z" />
		<path
			fill="none"
			stroke="var(--c-butter)"
			stroke-width="1.6"
			stroke-linecap="round"
			opacity=".7"
			d="M-9 3C-2 1 4-2 8-5"
		/>
	{/if}
</g>
