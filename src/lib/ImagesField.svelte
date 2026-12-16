<!-- In the recipe form: pictures to upload, to delete and to link to, for the recipe or for one of
     its steps. Nothing happens before Save. -->
<script lang="ts">
	import ImageUp from '@jis3r/icons/icons/image-up';
	import Plus from '@jis3r/icons/icons/plus';
	import X from '@jis3r/icons/icons/x';
	import { imageUrl, type RecipeImage } from './images';
	import { t } from './lang.svelte';
	import { pop } from './motion';
	import MovingIcon from './MovingIcon.svelte';

	let {
		saved,
		added = $bindable(),
		removed = $bindable(),
		link = $bindable(),
		more = $bindable(),
		legend = t('Pictures')
	}: {
		saved: RecipeImage[];
		added: File[];
		removed: number[];
		/** A picture elsewhere on the web, and more of them. */
		link: string;
		more: string[];
		legend?: string;
	} = $props();

	/** The picture as a local address while it is shown. */
	const preview = (file: File) => (img: HTMLImageElement) => {
		img.src = URL.createObjectURL(file);
		return () => URL.revokeObjectURL(img.src);
	};
	const tile = 'relative size-28 overflow-hidden rounded-lg border bg-card';
	const picture = 'size-full object-cover';
</script>

{#snippet drop(onclick: () => void, at = 'absolute top-1 right-1 bg-card')}
	<button
		type="button"
		class={[
			'grid size-9 shrink-0 place-items-center rounded-full text-foreground transition hover:text-lingon active:scale-90',
			at
		]}
		aria-label={t('Remove the picture')}
		{onclick}
	>
		<MovingIcon icon={X} />
	</button>
{/snippet}

<fieldset class="text-sm text-steel">
	<legend class="mb-1.5">{legend}</legend>
	<div class="flex flex-wrap gap-2">
		{#each saved.filter((i) => !removed.includes(i.id)) as i (i.id)}
			<div class={tile} transition:pop>
				<img class={picture} src={imageUrl(i)} alt="" />
				{@render drop(() => removed.push(i.id))}
			</div>
		{/each}
		{#each added as file, n (file)}
			<div class={tile} transition:pop>
				<img class={picture} alt="" {@attach preview(file)} />
				{@render drop(() => added.splice(n, 1))}
			</div>
		{/each}
		<label
			class="flex size-28 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-steel/40 text-center transition hover:border-steel hover:text-foreground has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
		>
			<MovingIcon icon={ImageUp} size={24} />
			{t('Add pictures')}
			<input
				type="file"
				name="pictures"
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
	<label class="caption mt-4">
		{t('Picture from a link')}
		<input class="input" type="url" name="image" placeholder="https://" bind:value={link} />
	</label>
	{#each more.keys() as n (n)}
		<div class="mt-2 flex items-center gap-1">
			<input
				class="input flex-1"
				type="url"
				name="image"
				aria-label={t('Picture from a link')}
				placeholder="https://"
				bind:value={more[n]}
			/>
			{@render drop(() => more.splice(n, 1), 'hover:bg-muted')}
		</div>
	{/each}
	<button
		type="button"
		class="mt-2 flex min-h-10 items-center gap-1.5 font-semibold text-foreground"
		disabled={more.length >= 20}
		onclick={() => more.push('')}
	>
		<MovingIcon icon={Plus} size={18} />{t('Another picture link')}
	</button>
</fieldset>
