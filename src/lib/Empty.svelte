<!-- An empty place on the sheet: what is missing here, and what to do about it. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Cover from './Cover.svelte';
	import { pop } from './motion';

	let {
		title,
		text,
		drawing = '',
		children
	}: { title: string; text: string; drawing?: string; children?: Snippet } = $props();
</script>

<div class="mx-auto my-10 max-w-sm text-center" data-ink="cream" in:pop>
	<div class="mx-auto w-52 rounded-lg border-2 border-dashed border-steel/40 p-4">
		<Cover title={drawing} />
	</div>
	<p class="mt-5 font-display text-2xl">{title}</p>
	<p class="mt-1 text-balance text-steel">{text}</p>
	{#if children}<div class="mt-5 flex justify-center">{@render children()}</div>{/if}
</div>
