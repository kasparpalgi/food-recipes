<!-- Text with the web addresses in it as links, each opening in a new tab. -->
<script lang="ts">
	import { linkify } from './linkify';

	let { text }: { text: string } = $props();
</script>

<!-- One line: a line break here would show in text that keeps its own (whitespace-pre-line). -->
<!-- eslint-disable svelte/no-navigation-without-resolve -- addresses elsewhere on the web -->
<!-- prettier-ignore -->
{#each linkify(text) as p, n (n)}{#if p.href}<a class="underline underline-offset-4 wrap-anywhere" href={p.href} target="_blank" rel="noreferrer">{p.text}</a>{:else}{p.text}{/if}{/each}
