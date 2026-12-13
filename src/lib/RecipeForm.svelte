<!-- One form for adding and editing. Ingredients are one per line: "500 g kukeseeni (hakitud)". -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { untrack } from 'svelte';
	import AiFill from './AiFill.svelte';
	import { Button } from './components/ui/button';
	import { fillEmpty } from './fill';
	import { deleteImage, uploadImage } from './images';
	import ImagesField from './ImagesField.svelte';
	import { t } from './lang.svelte';
	import LinksField from './LinksField.svelte';
	import {
		createRecipe,
		deleteRecipe,
		formatIngredient,
		lines,
		listCategories,
		updateRecipe,
		type Filled,
		type Recipe,
		type RecipeDraft
	} from './recipes';
	import { readTags } from './tags';
	import TagsField from './TagsField.svelte';

	// recipe: the saved one to edit. draft: an imported one to check and save as new.
	let { recipe, draft }: { recipe?: Recipe; draft?: RecipeDraft } = $props();
	// The form copies its values once; the page remounts it for another recipe.
	const r = untrack(() => recipe);
	const d = untrack(() => draft);
	const start = r ?? d;

	let f = $state({
		title: start?.title ?? '',
		category: start?.category ?? '',
		description: start?.description ?? '',
		servings: start?.servings ?? null,
		prep_min: start?.prep_min ?? null,
		cook_min: start?.cook_min ?? null,
		ingredients: (r?.ingredients.map(formatIngredient) ?? d?.ingredients ?? []).join('\n'),
		steps: start?.steps ?? '',
		notes: start?.notes ?? '',
		tags: start?.tags.map((tag) => t(tag)).join(', ') ?? '',
		links: start?.links.map((l) => ({ ...l })) ?? [],
		image_url: start?.image_url ?? ''
	});
	let images = $state({ added: [] as File[], removed: [] as number[] });
	let categories = $state<string[]>([]);
	listCategories().then(
		(c) => (categories = c),
		() => {}
	);
	let error = $state('');
	let busy = $state(false);
	let confirmDelete = $state(false);
	/** Set once a new recipe is in, so that trying again after a failed picture adds no second one. */
	let id = r?.id;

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

	const values = () => ({
		...f,
		ingredients: lines(f.ingredients),
		tags: readTags(f.tags),
		image_url: f.image_url || null
	});
	const hasPicture = $derived(
		!!f.image_url || images.added.length + (r?.images.length ?? 0) > images.removed.length
	);

	function save(e: SubmitEvent) {
		e.preventDefault();
		void run(async () => {
			id = (id ? await updateRecipe(id, values()) : await createRecipe(values())).id;
			// One by one, each struck off when done: a second try goes on where this one stopped.
			while (images.removed.length) {
				await deleteImage(id, images.removed[0]);
				images.removed.shift();
			}
			while (images.added.length) {
				await uploadImage(id, images.added[0]);
				images.added.shift();
			}
			await goto(resolve('/recipes/[id]', { id: String(id) }));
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

	const input =
		'w-full rounded-xl border border-input bg-card px-3 py-2 text-base text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50';
	const label = 'flex flex-col gap-1.5 text-sm text-moss';
</script>

<form class="mt-4 flex flex-col gap-4" onsubmit={save}>
	<label class={label}>{t('Title')} <input class={input} required bind:value={f.title} /></label>
	<AiFill
		title={f.title}
		{values}
		{hasPicture}
		onfill={(a: Filled) => fillEmpty(f, a, hasPicture)}
	/>
	<label class={label}>
		{t('Category')}
		<input class={input} maxlength="60" list="categories" bind:value={f.category} />
		<datalist id="categories">
			{#each categories as c (c)}<option value={c}></option>{/each}
		</datalist>
	</label>
	<label class={label}>
		{t('Description')}
		<textarea class={input} rows="2" bind:value={f.description}></textarea>
	</label>
	<div class="grid grid-cols-3 items-end gap-3">
		<label class={label}>
			{t('Servings')} <input class={input} type="number" min="1" bind:value={f.servings} />
		</label>
		<label class={label}>
			{t('Prep min')} <input class={input} type="number" min="0" bind:value={f.prep_min} />
		</label>
		<label class={label}>
			{t('Cook min')} <input class={input} type="number" min="0" bind:value={f.cook_min} />
		</label>
	</div>
	<label class={label}>
		{t('Ingredients, one per line')}
		<textarea
			class={input}
			rows="8"
			placeholder="500 g kukeseeni (hakitud)"
			bind:value={f.ingredients}></textarea>
	</label>
	<label class={label}>
		{t('Steps, one per line')}
		<textarea class={input} rows="8" bind:value={f.steps}></textarea>
	</label>
	<label class={label}>
		{t('Notes')} <textarea class={input} rows="3" bind:value={f.notes}></textarea>
	</label>
	<TagsField bind:value={f.tags} {input} {label} />
	<LinksField bind:links={f.links} {input} />
	<ImagesField saved={r?.images ?? []} bind:added={images.added} bind:removed={images.removed} />
	<label class={label}>
		{t('Picture from a link')}
		<input class={input} type="url" placeholder="https://" bind:value={f.image_url} />
	</label>
	{#if f.image_url}
		<img class="-mt-2 size-28 rounded-xl border object-cover" src={f.image_url} alt="" />
	{/if}

	{#if error}<p class="text-sm text-lingon" role="alert">{error}</p>{/if}
	<div class="flex gap-3">
		<Button type="submit" class="h-11 flex-1 rounded-xl text-base" disabled={busy}>
			{busy ? t('Saving…') : t('Save recipe')}
		</Button>
		{#if r}
			<Button
				variant="destructive"
				class="h-11 rounded-xl px-4 text-base"
				disabled={busy}
				onclick={remove}
			>
				{confirmDelete ? t('Tap again to delete') : t('Delete')}
			</Button>
		{/if}
	</div>
</form>
