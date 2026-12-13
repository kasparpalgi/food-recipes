<!-- In the recipe form: pictures to upload and to delete. Nothing happens before Save. -->
<script lang="ts">
	import ImageUp from '@jis3r/icons/icons/image-up';
	import X from '@jis3r/icons/icons/x';
	import { imageUrl, type RecipeImage } from './images';
	import { t } from './lang.svelte';

	let {
		saved,
		added = $bindable(),
		removed = $bindable()
	}: { saved: RecipeImage[]; added: File[]; removed: number[] } = $props();

	/** The picture as a local address while it is shown. */
	const preview = (file: File) => (img: HTMLImageElement) => {
		img.src = URL.createObjectURL(file);
		return () => URL.revokeObjectURL(img.src);
	};
	const tile = 'relative size-28 overflow-hidden rounded-xl border bg-card';
	const picture = 'size-full object-cover';
</script>

{#snippet drop(onclick: () => void)}
	<button
		type="button"
		class="absolute top-1 right-1 grid size-9 place-items-center rounded-full bg-card/90 text-foreground hover:text-lingon"
		aria-label={t('Remove the picture')}
		{onclick}
	>
		<X size={18} />
	</button>
{/snippet}

<fieldset class="text-sm text-moss">
	<legend class="mb-1.5">{t('Pictures')}</legend>
	<div class="flex flex-wrap gap-2">
		{#each saved.filter((i) => !removed.includes(i.id)) as i (i.id)}
			<div class={tile}>
				<img class={picture} src={imageUrl(i)} alt="" />
				{@render drop(() => removed.push(i.id))}
			</div>
		{/each}
		{#each added as file, n (file)}
			<div class={tile}>
				<img class={picture} alt="" {@attach preview(file)} />
				{@render drop(() => added.splice(n, 1))}
			</div>
		{/each}
		<label
			class="flex size-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-moss/60 bg-card text-center hover:bg-muted has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
		>
			<span aria-hidden="true"><ImageUp size={22} /></span>
			{t('Add pictures')}
			<input
				type="file"
				class="sr-only"
				accept="image/*"
				multiple
				onchange={(e) => {
					added.push(...(e.currentTarget.files ?? []));
					e.currentTarget.value = '';
				}}
			/>
		</label>
	</div>
</fieldset>
