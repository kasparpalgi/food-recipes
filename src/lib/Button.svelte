<!-- shadcn's button in this app's size and shape; it gives way a little when pressed. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button } from './components/ui/button';
	import { cn } from './utils';

	type Props = {
		children: Snippet;
		class?: string;
		variant?: 'default' | 'outline' | 'ghost' | 'destructive';
		/** Makes it a link. */
		href?: string;
		type?: 'submit';
		disabled?: boolean;
		onclick?: () => void;
		'aria-label'?: string;
		'aria-expanded'?: boolean;
	};
	let { class: className, children, ...rest }: Props = $props();
</script>

<Button
	class={cn(
		"h-11 gap-2 rounded-xl bg-clip-border px-4 text-base duration-150 active:scale-97 [&_svg:not([class*='size-'])]:size-4.5",
		'focus-visible:ring-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
		className
	)}
	{...rest}
>
	{@render children()}
</Button>
