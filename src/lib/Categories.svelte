<!-- One row of category chips above the list; tapping the chosen one shows all again. -->
<script lang="ts">
	import { t } from './lang.svelte';

	let {
		names,
		value,
		onchange
	}: { names: string[]; value: string; onchange: (category: string) => void } = $props();
	const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
</script>

<div class="-mx-4 flex gap-1.5 overflow-x-auto px-4 py-1" role="group" aria-label={t('Category')}>
	{#each ['', ...names] as name (name)}
		{@const on = same(name, value)}
		<button
			type="button"
			aria-pressed={on}
			class={[
				'shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors',
				on ? 'border-primary bg-primary font-medium text-primary-foreground' : 'bg-card'
			]}
			onclick={() => onchange(on ? '' : name)}
		>
			{name || t('All')}
		</button>
	{/each}
</div>
