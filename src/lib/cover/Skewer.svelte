<!-- Kebab and everything else from the grill. -->
<svelte:options namespace="svg" />

<script lang="ts">
	const RODS = [
		{ y: 70, slide: 9, food: ['meat', 'pepper', 'meat', 'tomato', 'meat'] },
		{ y: 114, slide: -9, food: ['meat', 'tomato', 'meat', 'pepper', 'meat'] }
	];
</script>

<g transform="rotate(-24 120 92)">
	{#each RODS as { y, slide, food } (y)}
		<g class="wakes" style="--x: {slide}px; --turn: {slide / 3}deg; transform-origin: 120px {y}px">
			<path stroke="var(--c-ink)" stroke-width="4.5" stroke-linecap="round" d="M32 {y}H214" />
			<circle cx="26" cy={y} r="7" fill="none" stroke="var(--c-ink)" stroke-width="4.5" />
			{#each food as piece, n (n)}
				<g transform="translate({66 + n * 29} {y})">
					{#if piece === 'meat'}
						<rect x="-16" y="-15" width="32" height="30" rx="10" fill="#8f4522" />
						<path
							stroke="#5f2a12"
							stroke-width="3.5"
							stroke-linecap="round"
							d="M-7-8V8M1-9V9M9-8V8"
						/>
					{:else if piece === 'tomato'}
						<circle r="14" fill="#d4452c" />
						<path class="shine" d="M-8-2C-8-7-5-10 0-10C-3-8-4-5-4-1Z" />
					{:else}
						<rect x="-9" y="-14" width="18" height="28" rx="6" fill="var(--c-dill)" />
					{/if}
				</g>
			{/each}
		</g>
	{/each}
</g>
