<!-- On the recipe page: the steps, numbered, each with its pictures. -->
<script lang="ts">
	import { t } from './lang.svelte';
	import Linked from './Linked.svelte';
	import { picturesOf } from './pictures';
	import { lines, type Recipe } from './recipes';

	let { recipe: r }: { recipe: Recipe } = $props();
</script>

<section>
	<h2 class="text-3xl">{t('Steps')}</h2>
	<ol class="mt-5 space-y-6">
		{#each lines(r.steps) as step, n (n)}
			<li class="flex gap-4">
				<span
					class="grid size-10 shrink-0 place-items-center rounded-full bg-field font-display text-xl text-on"
					aria-hidden="true"
				>
					{n + 1}
				</span>
				<div class="min-w-0 flex-1 pt-1.5">
					<p class="max-w-[65ch] leading-relaxed"><Linked text={step} /></p>
					{#each picturesOf(r, n) as src, k (k)}
						<img
							class="mt-3 max-h-96 w-full max-w-xl rounded-lg object-cover"
							{src}
							alt={t('Step {n}', { n: n + 1 })}
							loading="lazy"
						/>
					{/each}
				</div>
			</li>
		{/each}
	</ol>
</section>
