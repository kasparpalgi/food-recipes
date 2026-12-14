<!-- A link back up. Come from there, it goes back to the same place on the page and the same
     filters, as the browser's own button would. -->
<script lang="ts">
	import ArrowLeft from '@jis3r/icons/icons/arrow-left';
	import type { Snippet } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import MovingIcon from './MovingIcon.svelte';

	let { href, children }: { href: string; children: Snippet } = $props();
	let cameFromThere = false;
	afterNavigate(({ from }) => (cameFromThere = from?.url.pathname === href));
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- the caller resolves it -->
<a
	{href}
	class="-ml-2 inline-flex h-11 items-center gap-1.5 rounded-lg px-2 text-steel transition-colors hover:text-foreground"
	onclick={(e) => {
		if (!cameFromThere || e.metaKey || e.ctrlKey || e.shiftKey) return;
		e.preventDefault();
		history.back();
	}}
>
	<MovingIcon icon={ArrowLeft} />
	{@render children()}
</a>
<!-- eslint-enable svelte/no-navigation-without-resolve -->
