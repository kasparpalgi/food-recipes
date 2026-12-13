<!-- A title on a label: up to `size`, and small enough for its longest word to stay whole.
     (Estonian words are long, and browsers cannot hyphenate them.) -->
<script lang="ts">
	let {
		text,
		size,
		tag = 'h2',
		name
	}: {
		text: string;
		size: string;
		tag?: string;
		/** For the view transition. */
		name?: string;
	} = $props();
	const longest = $derived(Math.max(...text.split(/[\s-]+/).map((word) => word.length)));
</script>

<div class="@container">
	<!-- 0.58: how wide a letter is, as a part of the font size. -->
	<svelte:element
		this={tag}
		class="block w-fit max-w-full font-display leading-[1.08] text-balance wrap-break-word"
		style:font-size="max(0.75rem, min({size}, {100 / (longest * 0.58)}cqi))"
		style:view-transition-name={name}
	>
		{text}
	</svelte:element>
</div>
