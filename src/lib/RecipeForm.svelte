<!-- One form for adding and editing. Ingredients are one per line: "500 g kukeseeni (hakitud)". -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { untrack } from 'svelte';
	import { Button } from './components/ui/button';
	import { EQUIPMENT, STARTER_TAGS } from './filters';
	import {
		createRecipe,
		deleteRecipe,
		formatIngredient,
		lines,
		updateRecipe,
		type Recipe,
		type RecipeDraft
	} from './recipes';

	// recipe: the saved one to edit. draft: an imported one to check and save as new.
	let { recipe, draft }: { recipe?: Recipe; draft?: RecipeDraft } = $props();
	// The form copies its values once; the page remounts it for another recipe.
	const r = untrack(() => recipe);
	const d = untrack(() => draft);
	const start = r ?? d;

	let f = $state({
		title: start?.title ?? '',
		description: start?.description ?? '',
		servings: start?.servings ?? null,
		prep_min: start?.prep_min ?? null,
		cook_min: start?.cook_min ?? null,
		ingredients: (r?.ingredients.map(formatIngredient) ?? d?.ingredients ?? []).join('\n'),
		steps: start?.steps ?? '',
		notes: start?.notes ?? '',
		tags: start?.tags.join(', ') ?? '',
		source_url: start?.source_url ?? '',
		image_url: start?.image_url ?? ''
	});
	let error = $state('');
	let busy = $state(false);
	let confirmDelete = $state(false);

	const show = (id: number) => goto(resolve('/recipes/[id]', { id: String(id) }));

	async function run(action: () => Promise<unknown>) {
		busy = true;
		error = '';
		try {
			await action();
		} catch (e) {
			error = (e as Error).message;
		} finally {
			busy = false;
		}
	}

	function save(e: SubmitEvent) {
		e.preventDefault();
		const values = {
			...f,
			ingredients: lines(f.ingredients),
			tags: f.tags
				.split(',')
				.map((t) => t.trim())
				.filter(Boolean),
			source_url: f.source_url || null,
			image_url: f.image_url || null
		};
		void run(async () => {
			const { id } = r ? await updateRecipe(r.id, values) : await createRecipe(values);
			await show(id);
		});
	}

	function remove() {
		if (!r) return;
		if (!confirmDelete) return void (confirmDelete = true);
		void run(async () => {
			await deleteRecipe(r.id);
			await goto(resolve('/'));
		});
	}

	const tagNames = $derived(
		f.tags
			.split(',')
			.map((t) => t.trim().toLowerCase())
			.filter(Boolean)
	);
	function toggleTag(t: string) {
		const has = tagNames.includes(t);
		f.tags = (has ? tagNames.filter((x) => x !== t) : [...tagNames, t]).join(', ');
	}

	const input =
		'w-full rounded-xl border border-input bg-card px-3 py-2 text-base text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50';
	const label = 'flex flex-col gap-1.5 text-sm text-moss';
</script>

<form class="mt-4 flex flex-col gap-4" onsubmit={save}>
	<label class={label}>Title <input class={input} required bind:value={f.title} /></label>
	<label class={label}>
		Description <textarea class={input} rows="2" bind:value={f.description}></textarea>
	</label>
	<div class="grid grid-cols-3 gap-3">
		<label class={label}>
			Servings <input class={input} type="number" min="1" bind:value={f.servings} />
		</label>
		<label class={label}>
			Prep min <input class={input} type="number" min="0" bind:value={f.prep_min} />
		</label>
		<label class={label}>
			Cook min <input class={input} type="number" min="0" bind:value={f.cook_min} />
		</label>
	</div>
	<label class={label}>
		Ingredients, one per line
		<textarea
			class={input}
			rows="8"
			placeholder="500 g kukeseeni (hakitud)"
			bind:value={f.ingredients}></textarea>
	</label>
	<label class={label}>
		Steps, one per line <textarea class={input} rows="8" bind:value={f.steps}></textarea>
	</label>
	<label class={label}>
		Notes <textarea class={input} rows="3" bind:value={f.notes}></textarea>
	</label>
	<label class={label}>
		Tags, comma separated <input class={input} placeholder="easy, oven" bind:value={f.tags} />
	</label>
	<div class="-mt-2 flex flex-wrap gap-1.5" aria-label="Common tags">
		{#each [...STARTER_TAGS, ...EQUIPMENT] as t (t)}
			<button
				type="button"
				aria-pressed={tagNames.includes(t)}
				class={[
					'rounded-full border px-2.5 py-1 text-sm transition-all active:scale-95',
					tagNames.includes(t)
						? 'border-chanterelle bg-chanterelle text-primary'
						: 'bg-card text-moss'
				]}
				onclick={() => toggleTag(t)}
			>
				{t}
			</button>
		{/each}
	</div>
	<label class={label}>
		Source link <input class={input} type="url" bind:value={f.source_url} />
	</label>
	<label class={label}>
		Image link <input class={input} type="url" bind:value={f.image_url} />
	</label>

	{#if error}<p class="text-sm text-lingon">{error}</p>{/if}
	<div class="flex gap-3">
		<Button type="submit" class="h-11 flex-1 rounded-xl text-base" disabled={busy}>
			Save recipe
		</Button>
		{#if r}
			<Button variant="destructive" class="h-11 rounded-xl px-4 text-base" onclick={remove}>
				{confirmDelete ? 'Tap again to delete' : 'Delete'}
			</Button>
		{/if}
	</div>
</form>
