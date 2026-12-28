<script lang="ts">
	import Download from '@jis3r/icons/icons/download';
	import { tick } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import {
		Back,
		Button,
		Ideas,
		importRecipe,
		MovingIcon,
		pop,
		RecipeForm,
		t,
		type Imported,
		type RecipeDraft
	} from '#lib';

	// A suggestion from the web comes with its link: read it at once.
	let url = $state(page.url.searchParams.get('url') ?? '');
	let imported = $state.raw<Imported | null>(null);
	/** What the form starts with: an imported recipe, or a suggested dish's name. The AI fills it in. */
	let draft = $state.raw<RecipeDraft>();
	let form: HTMLElement;
	let error = $state('');
	let busy = $state(false);

	async function read(e?: SubmitEvent) {
		e?.preventDefault();
		busy = true;
		error = '';
		try {
			imported = await importRecipe(url);
			draft = imported.recipe;
		} catch (e) {
			error = (e as Error).message;
		} finally {
			busy = false;
		}
	}
	if (page.url.searchParams.has('url')) void read();

	async function pick(title: string) {
		imported = null;
		draft = {
			title,
			category: '',
			description: '',
			servings: null,
			prep_min: null,
			cook_min: null,
			ingredients: [],
			steps: '',
			notes: '',
			tags: [],
			links: [],
			image_url: null
		};
		await tick();
		form.scrollIntoView({ behavior: prefersReducedMotion.current ? 'auto' : 'smooth' });
	}
</script>

<svelte:head><title>{t('New recipe')}</title></svelte:head>

<main class="mx-auto max-w-[70rem] px-4 pb-12 md:px-6">
	<div class="py-2 md:pt-4"><Back href={resolve('/')}>{t('All recipes')}</Back></div>
	<h1 class="text-4xl lg:text-5xl">{t('New recipe')}</h1>

	<form class="panel mt-5" onsubmit={read}>
		<label class="caption" for="import-url">{t('Import from a link')}</label>
		<div class="mt-1.5 flex gap-2">
			<input
				id="import-url"
				class="input"
				type="url"
				required
				placeholder="https://www.rimi.ee/retseptid/…"
				bind:value={url}
			/>
			<Button type="submit" class="h-auto" disabled={busy}>
				<MovingIcon icon={Download} animate={busy} />
				{busy ? t('Reading…') : t('Import')}
			</Button>
		</div>
		<div aria-live="polite" class="text-sm">
			{#if error}
				<p class="mt-2 text-lingon">{error}</p>
			{:else if imported && !busy}
				<p class="mt-2" in:pop>
					{imported.by === 'ai' ? t('Read by AI.') : t('Read from the page.')}
					{#if imported.metric}{t('Cups, pounds, inches and °F are now metric.')}{/if}
					{t('Check it against the page, then save. Nothing is saved yet.')}
				</p>
			{/if}
		</div>
	</form>

	<Ideas onpick={pick} />

	<div bind:this={form} class="scroll-mt-20">
		{#key draft}<RecipeForm {draft} />{/key}
	</div>
</main>
