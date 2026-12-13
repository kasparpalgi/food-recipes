<!-- In the recipe form: tags as text, and below it the usual ones and my own to tap on or off. -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { t } from './lang.svelte';
	import { listTags } from './recipes';
	import { EQUIPMENT, readTags, STARTER_TAGS } from './tags';

	let {
		value = $bindable(),
		input,
		label
	}: { value: string; input: string; label: string } = $props();

	const tags = $derived(readTags(value));
	let pick = $state([
		...new Set([...STARTER_TAGS, ...EQUIPMENT, ...untrack(() => readTags(value))])
	]);
	listTags().then(
		(all) => (pick = [...new Set([...pick, ...all])]),
		() => {}
	);

	function toggle(tag: string) {
		const next = tags.includes(tag) ? tags.filter((x) => x !== tag) : [...tags, tag];
		value = next.map((x) => t(x)).join(', ');
	}
</script>

<label class={label}>
	{t('Tags, comma separated')}
	<input class={input} placeholder="{t('easy')}, {t('oven')}" bind:value />
</label>
<div class="-mt-2 flex flex-wrap gap-1.5" role="group" aria-label={t('Common tags')}>
	{#each pick as tag (tag)}
		<button
			type="button"
			aria-pressed={tags.includes(tag)}
			class={[
				'rounded-full border px-2.5 py-1 text-sm transition-all active:scale-95',
				tags.includes(tag) ? 'border-chanterelle bg-chanterelle text-primary' : 'bg-card text-moss'
			]}
			onclick={() => toggle(tag)}
		>
			{t(tag)}
		</button>
	{/each}
</div>
