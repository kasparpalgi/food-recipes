<!-- A few choices side by side, one of them on; the white tile slides to it. -->
<script lang="ts" generics="T extends string | number | boolean">
	let {
		label,
		options,
		value,
		onpick
	}: { label: string; options: [T, string][]; value: T | null; onpick: (value: T) => void } =
		$props();
	const at = $derived(options.findIndex(([v]) => v === value));
</script>

<div
	class="relative grid w-fit auto-cols-fr grid-flow-col rounded-lg bg-muted p-0.75 text-sm"
	role="group"
	aria-label={label}
>
	<span
		class={[
			'absolute inset-y-0.75 left-0.75 rounded-md bg-card shadow-sm transition duration-300 ease-out',
			at < 0 && 'opacity-0'
		]}
		style:width="calc((100% - 0.375rem) / {options.length})"
		style:translate="{Math.max(at, 0) * 100}%"
	></span>
	{#each options as [v, text] (v)}
		<button
			type="button"
			aria-pressed={v === value}
			class={[
				'relative rounded-md px-3 py-1.5 whitespace-nowrap tabular-nums transition-colors',
				v === value ? 'font-semibold' : 'text-steel hover:text-foreground'
			]}
			onclick={() => onpick(v)}
		>
			{text}
		</button>
	{/each}
</div>
