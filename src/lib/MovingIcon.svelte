<!-- An icon that moves when the mouse is anywhere on its link or button, and once for each tap.
     `animate` keeps it moving. It is only for show: the link or button has the words. -->
<script lang="ts">
	import { flushSync, type Component } from 'svelte';
	import type { Attachment } from 'svelte/attachments';

	type IconProps = { size?: number; strokeWidth?: number; animate?: boolean; class?: string };
	let {
		icon: Icon,
		size = 18,
		strokeWidth = 2,
		animate = false
	}: {
		icon: Component<IconProps>;
		size?: number;
		strokeWidth?: number;
		animate?: boolean;
	} = $props();

	let moving = $state(false);
	const playing = $derived(animate || moving);

	const follow: Attachment<HTMLElement> = (node) => {
		const control = node.closest<HTMLElement>('a, button, label') ?? node;
		let timer: ReturnType<typeof setTimeout>;
		const hover = (e: PointerEvent) => {
			if (e.pointerType === 'mouse') moving = e.type === 'pointerenter';
		};
		const tap = (e: PointerEvent) => {
			if (e.pointerType === 'mouse') return;
			// From the start again, also when the last tap's animation is still running.
			flushSync(() => (moving = false));
			node.getBoundingClientRect();
			moving = true;
			clearTimeout(timer);
			timer = setTimeout(() => (moving = false), 800);
		};
		control.addEventListener('pointerenter', hover);
		control.addEventListener('pointerleave', hover);
		control.addEventListener('pointerup', tap);
		return () => {
			clearTimeout(timer);
			control.removeEventListener('pointerenter', hover);
			control.removeEventListener('pointerleave', hover);
			control.removeEventListener('pointerup', tap);
		};
	};
</script>

<span {@attach follow} aria-hidden="true" class="pointer-events-none inline-flex shrink-0">
	<Icon {size} {strokeWidth} animate={playing} class="flex" />
</span>
