<!-- A labelled text field for the account forms. -->
<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	let {
		label,
		value = $bindable(''),
		...rest
	}: { label: string; value?: string } & Omit<HTMLInputAttributes, 'value'> = $props();
</script>

<label class="flex flex-col gap-1 text-sm text-moss">
	{label}
	<input
		class="h-11 rounded-xl border border-input bg-card px-3 text-base text-foreground outline-none read-only:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
		required
		{...rest}
		bind:value
	/>
</label>
