<!-- Fries in a paper cone. -->
<svelte:options namespace="svg" />

<script lang="ts">
	/** x, top, tilt and how far each jumps. */
	const FRIES = [
		[84, 56, -13, -6],
		[99, 40, -8, -12],
		[113, 50, -3, -5],
		[126, 34, 2, -14],
		[140, 46, 6, -8],
		[154, 54, 12, -5],
		[92, 62, -5, -9],
		[107, 58, 4, -7],
		[121, 62, -4, -11],
		[134, 60, 5, -6],
		[147, 66, 8, -10]
	];
</script>

<path fill="var(--ware)" d="M72 88C90 66 150 66 168 88V100H72Z" />
<path class="shade" d="M72 88C90 66 150 66 168 88V100H72Z" />
{#each FRIES as [x, y, turn, jump], n (n)}
	<g class="wakes" style="--y: {jump}px; --wait: {(n * 37) % 110}ms">
		<g transform="rotate({turn} {x} 120)">
			<rect x={x - 6} {y} width="12" height="76" rx="2.5" fill={n % 2 ? '#fbc94a' : '#f4b62f'} />
			<rect x={x + 2} {y} width="4" height="76" rx="2" fill="#d98f1a" opacity=".55" />
		</g>
	</g>
{/each}
<path fill="var(--ware)" d="M70 86C88 102 152 102 170 86L159 143a9 9 0 0 1-9 7H90a9 9 0 0 1-9-7Z" />
<path
	fill="var(--c-paper)"
	d="M94 98.500L98 150H108L105 99.800ZM132 150H142L146 98.500L135 99.800Z"
	opacity=".9"
/>
<path
	class="shade"
	d="M170 86L159 143a9 9 0 0 1-9 7H138C148 136 153 118 155 94C161 92 166 89 170 86Z"
/>
