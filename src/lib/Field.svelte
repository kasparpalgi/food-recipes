<!-- A labelled text field for the account forms. -->
<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	let {
		label,
		value = $bindable(''),
		...rest
	}: { label: string; value?: string } & Omit<HTMLInputAttributes, 'value'> = $props();
</script>

<label class="caption">
	{label}
	<input class="input" name={rest.type} required {...rest} bind:value />
</label>
