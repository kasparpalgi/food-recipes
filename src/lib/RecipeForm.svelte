<!-- One form for adding and editing. Ingredients are one per line: "500 g kukeseeni (hakitud)". -->
<script lang="ts">
	import Trash from '@jis3r/icons/icons/trash-2';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { untrack } from 'svelte';
	import AiFill from './AiFill.svelte';
	import Button from './Button.svelte';
	import { fillEmpty } from './fill';
	import FlagPick from './FlagPick.svelte';
	import { COUNTRIES, flagsIn, toggleFlag } from './flags';
	import ImagesField from './ImagesField.svelte';
	import LabelPreview from './LabelPreview.svelte';
	import { t } from './lang.svelte';
	import LinksField from './LinksField.svelte';
	import MovingIcon from './MovingIcon.svelte';
	import { linksOf, savePictures, stepPicsOf } from './pictures';
	import {
		createRecipe,
		deleteRecipe,
		formatIngredient,
		lines,
		listCategories,
		updateRecipe,
		type Category,
		type Filled,
		type Recipe,
		type RecipeDraft
	} from './recipes';
	import { recipeParam } from './slug';
	import StepPictures from './StepPictures.svelte';
	import { readTags } from './tags';
	import TagsField from './TagsField.svelte';
	import VisibilityField from './VisibilityField.svelte';

	// recipe: the saved one to edit. draft: an imported one to check and save as new, which the AI
	// fills in at once.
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
		image_url: start?.image_url ?? '',
		homes: r?.homes ?? [],
		visibility: r?.visibility ?? 'public'
	});
	const saved = r?.images ?? [];
	const own = saved.filter((i) => i.step === null);
	/** The recipe's own pictures; the first link is f.image_url. And each step's. */
	let images = $state({
		added: [] as File[],
		removed: [] as number[],
		more: r?.pictures.filter((p) => p.step === null).map((p) => p.url) ?? []
	});
	let stepPics = $state(stepPicsOf(r?.pictures ?? []));
	const steps = $derived(lines(f.steps));
	let categories = $state<Category[]>([]);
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
		...linksOf([f.image_url, ...images.more], stepPics, steps.length)
	});
	const hasPicture = $derived(
		images.more.some(Boolean) ||
			!!f.image_url ||
			images.added.length > 0 ||
			own.some((i) => !images.removed.includes(i.id))
	);

	function save(e: SubmitEvent) {
		e.preventDefault();
		void run(async () => {
			id = (id ? await updateRecipe(id, values()) : await createRecipe(values())).id;
			await savePictures(id, saved, images, stepPics, steps.length);
			await goto(resolve('/recipes/[id]', { id: recipeParam({ id, title: f.title }) }));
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
</script>

{#snippet number(key: 'servings' | 'prep_min' | 'cook_min', text: string, min: number)}
	<label class="caption">
		{text} <input class="input" type="number" name={key} {min} bind:value={f[key]} />
	</label>
{/snippet}

{#snippet area(
	key: 'description' | 'ingredients' | 'steps' | 'notes',
	text: string,
	size: string,
	placeholder = ''
)}
	<label class={['caption', size]}>
		{text}
		<textarea
			class="input field-sizing-content min-h-[inherit] flex-1"
			name={key}
			{placeholder}
			bind:value={f[key]}></textarea>
	</label>
{/snippet}

<form class="mt-6 grid items-start gap-x-10 gap-y-6 lg:grid-cols-[1fr_17rem]" onsubmit={save}>
	<div class="grid gap-5 *:min-w-0 md:grid-cols-2">
		<label class="caption md:col-span-2">
			{t('Title')}
			<input class="input h-13 text-lg" name="title" required bind:value={f.title} />
		</label>
		<div class="md:col-span-2">
			<FlagPick
				label={t('Flag in the title')}
				codes={COUNTRIES}
				shown={flagsIn(f.title)}
				picked={flagsIn(f.title)}
				onpick={(code: string) => (f.title = toggleFlag(f.title, code))}
			/>
		</div>
		<div class="md:col-span-2">
			<AiFill
				title={f.title}
				{values}
				{hasPicture}
				now={!!d}
				onfill={(a: Filled) => fillEmpty(f, a, hasPicture)}
			/>
		</div>
		<label class="caption justify-end">
			{t('Category')}
			<input
				class="input"
				name="category"
				maxlength="60"
				list="categories"
				bind:value={f.category}
			/>
			<datalist id="categories">
				{#each categories as c (c.name)}<option value={c.name}></option>{/each}
			</datalist>
		</label>
		<div class="grid grid-cols-3 items-end gap-3">
			{@render number('servings', t('Servings'), 1)}
			{@render number('prep_min', t('Prep min'), 0)}
			{@render number('cook_min', t('Cook min'), 0)}
		</div>
		{@render area('description', t('Description'), 'min-h-18 md:col-span-2')}
		{@render area(
			'ingredients',
			t('Ingredients, one per line'),
			'min-h-64',
			'500 g kukeseeni (hakitud)'
		)}
		{@render area('steps', t('Steps, one per line'), 'min-h-64')}
		{@render area('notes', t('Notes'), 'min-h-24 md:col-span-2')}
		<div class="md:col-span-2"><TagsField bind:value={f.tags} /></div>
		<VisibilityField bind:value={f.visibility} bind:homes={f.homes} />
		<LinksField bind:links={f.links} />
		<ImagesField
			saved={own}
			bind:added={images.added}
			bind:removed={images.removed}
			bind:link={f.image_url}
			bind:more={images.more}
		/>
		<div class="md:col-span-2">
			<StepPictures {steps} {saved} bind:pics={stepPics} bind:removed={images.removed} />
		</div>
	</div>

	<aside class="grid gap-3 lg:sticky lg:top-22">
		<div class="mb-1 w-52 max-lg:mx-auto lg:w-full"><LabelPreview recipe={r} {f} {images} /></div>
		{#if error}<p class="text-sm text-lingon" role="alert">{error}</p>{/if}
		<Button type="submit" class="h-12" disabled={busy}>
			{busy ? t('Saving…') : t('Save recipe')}
		</Button>
		{#if r}
			<Button variant="destructive" disabled={busy} onclick={remove}>
				<MovingIcon icon={Trash} animate={confirmDelete} />
				{confirmDelete ? t('Tap again to delete') : t('Delete')}
			</Button>
		{/if}
	</aside>
</form>
