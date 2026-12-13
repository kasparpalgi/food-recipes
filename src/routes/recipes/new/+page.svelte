<script lang="ts">
	import { resolve } from '$app/paths';
	import { Button, importRecipe, RecipeForm, t, type Imported } from '#lib';

	let url = $state('');
	let imported = $state.raw<Imported | null>(null);
	let error = $state('');
	let busy = $state(false);

	async function read(e: SubmitEvent) {
		e.preventDefault();
		busy = true;
		error = '';
		try {
			imported = await importRecipe(url);
		} catch (e) {
			error = (e as Error).message;
		} finally {
			busy = false;
		}
	}
</script>

<main class="mx-auto max-w-2xl px-4 pt-4 pb-12">
	<a class="text-moss" href={resolve('/')}>← {t('All recipes')}</a>
	<h1 class="mt-2 text-4xl">{t('New recipe')}</h1>

	<form class="mt-4 flex flex-col gap-1.5" onsubmit={read}>
		<label class="text-sm text-moss" for="import-url">{t('Import from a link')}</label>
		<div class="flex gap-2">
			<input
				id="import-url"
				class="w-full min-w-0 rounded-xl border border-input bg-card px-3 py-2 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
				type="url"
				required
				placeholder="https://www.rimi.ee/retseptid/…"
				bind:value={url}
			/>
			<Button type="submit" class="h-auto rounded-xl px-4 text-base" disabled={busy}>
				{busy ? t('Reading…') : t('Import')}
			</Button>
		</div>
		<div aria-live="polite" class="text-sm">
			{#if error}
				<p class="text-lingon">{error}</p>
			{:else if imported && !busy}
				<p>
					{imported.by === 'ai' ? t('Read by AI.') : t('Read from the page.')}
					{t('Check it against the page, then save. Nothing is saved yet.')}
				</p>
			{/if}
		</div>
	</form>

	{#key imported}<RecipeForm draft={imported?.recipe} />{/key}
</main>
