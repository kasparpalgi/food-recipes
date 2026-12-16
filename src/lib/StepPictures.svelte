<!-- In the recipe form: pictures for any step, uploaded or from a link. They belong to the step's
     number, not its text: put a step in above, and they show on the step before theirs. -->
<script lang="ts">
	import { untrack } from 'svelte';
	import type { RecipeImage } from './images';
	import ImagesField from './ImagesField.svelte';
	import { t } from './lang.svelte';
	import { blank, type Pics } from './pictures';

	let {
		steps,
		saved,
		pics = $bindable(),
		removed = $bindable()
	}: { steps: string[]; saved: RecipeImage[]; pics: Pics[]; removed: number[] } = $props();

	$effect.pre(() => {
		while (pics.length < steps.length) pics.push(blank());
	});
	/** Open from the start: the steps that have pictures. */
	const opened = untrack(
		() => new Set([...saved.map((i) => i.step), ...pics.flatMap((p, n) => (p.link ? [n] : []))])
	);
	const has = (n: number) =>
		saved.some((i) => i.step === n && !removed.includes(i.id)) ||
		!!(pics[n].added.length || pics[n].link || pics[n].more.length);
</script>

{#if steps.length}
	<fieldset class="text-sm text-steel">
		<legend class="mb-1.5">{t('Pictures for the steps')}</legend>
		<div class="divide-y rounded-lg border bg-card">
			{#each steps as text, n (n)}
				{#if pics[n]}
					<details class="px-4" open={opened.has(n)}>
						<summary class="flex min-h-12 cursor-pointer items-center gap-3 text-foreground">
							<b class="shrink-0">{n + 1}.</b>
							<span class="truncate">{text}</span>
							{#if has(n)}<span class="ml-auto shrink-0 text-steel">{t('Pictures')}</span>{/if}
						</summary>
						<div class="pb-4">
							<ImagesField
								legend={t('Step {n}', { n: n + 1 })}
								saved={saved.filter((i) => i.step === n)}
								bind:added={pics[n].added}
								bind:removed
								bind:link={pics[n].link}
								bind:more={pics[n].more}
							/>
						</div>
					</details>
				{/if}
			{/each}
		</div>
	</fieldset>
{/if}
