<!-- One row of categories above the list; tapping the chosen one shows all again. -->
<script lang="ts">
	import { t } from './lang.svelte';

	let {
		names,
		value,
		onchange
	}: { names: string[]; value: string; onchange: (category: string) => void } = $props();
	const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
</script>

<div
	class="-mx-4 flex [scrollbar-width:none] gap-1.5 overflow-x-auto px-4 py-2 md:-mx-6 md:px-6"
	role="group"
	aria-label={t('Category')}
>
	{#each ['', ...names] as name (name)}
		{@const on = same(name, value)}
		<button
			type="button"
			aria-pressed={on}
			class={[
				'shrink-0 rounded-full border px-4 py-2 text-sm transition duration-200 active:scale-94',
				on
					? 'border-primary bg-primary font-medium text-primary-foreground'
					: 'bg-card hover:border-moss'
			]}
			onclick={() => onchange(on ? '' : name)}
		>
			{name || t('All')}
		</button>
	{/each}
</div>
