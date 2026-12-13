<!-- One form for adding and editing. Ingredients are one per line: "500 g kukeseeni (hakitud)". -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { untrack } from 'svelte';
	import {
		createRecipe,
		deleteRecipe,
		formatIngredient,
		lines,
		updateRecipe,
		type Recipe
	} from './recipes';

	let { recipe }: { recipe?: Recipe } = $props();
	// The form copies the recipe once; the page remounts it for another recipe.
	const r = untrack(() => recipe);

	let f = $state({
		title: r?.title ?? '',
		description: r?.description ?? '',
		servings: r?.servings ?? null,
		prep_min: r?.prep_min ?? null,
		cook_min: r?.cook_min ?? null,
		ingredients: r?.ingredients.map(formatIngredient).join('\n') ?? '',
		steps: r?.steps ?? '',
		notes: r?.notes ?? '',
		tags: r?.tags.join(', ') ?? '',
		source_url: r?.source_url ?? '',
		image_url: r?.image_url ?? ''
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
		const draft = {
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
			const { id } = r ? await updateRecipe(r.id, draft) : await createRecipe(draft);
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

	const input = 'w-full rounded border px-3 py-2';
	const label = 'flex flex-col gap-1 text-sm text-gray-600';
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
	<label class={label}>
		Source link <input class={input} type="url" bind:value={f.source_url} />
	</label>
	<label class={label}>
		Image link <input class={input} type="url" bind:value={f.image_url} />
	</label>

	{#if error}<p class="text-sm text-red-600">{error}</p>{/if}
	<div class="flex gap-3">
		<button class="flex-1 rounded bg-black py-2 text-white disabled:opacity-50" disabled={busy}>
			Save
		</button>
		{#if r}
			<button
				type="button"
				class="rounded border border-red-600 px-4 text-red-600"
				onclick={remove}
			>
				{confirmDelete ? 'Tap again to delete' : 'Delete'}
			</button>
		{/if}
	</div>
</form>
