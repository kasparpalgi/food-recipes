<!-- In the recipe form: tags as text, and below it the usual ones and my own to tap on or off. -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { t } from './lang.svelte';
	import { listTags } from './recipes';
	import { EQUIPMENT, readTags, STARTER_TAGS } from './tags';

	let { value = $bindable() }: { value: string } = $props();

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

<div>
	<label class="caption">
		{t('Tags, comma separated')}
		<input class="input" name="tags" placeholder="{t('easy')}, {t('oven')}" bind:value />
	</label>
	<div class="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={t('Common tags')}>
		{#each pick as tag (tag)}
			<button
				type="button"
				aria-pressed={tags.includes(tag)}
				class={[
					'rounded-full border px-3 py-1.5 text-sm transition duration-200 active:scale-92',
					tags.includes(tag)
						? 'border-chanterelle bg-chanterelle font-medium'
						: 'bg-card hover:border-moss'
				]}
				onclick={() => toggle(tag)}
			>
				{t(tag)}
			</button>
		{/each}
	</div>
</div>
