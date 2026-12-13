<!-- In the recipe form: asks the AI for what the recipe lacks. The form puts it in; nothing is saved. -->
<script lang="ts">
	import Sparkles from '@jis3r/icons/icons/sparkles';
	import Button from './Button.svelte';
	import { t } from './lang.svelte';
	import MovingIcon from './MovingIcon.svelte';
	import { aiFill, type Filled, type RecipeDraft } from './recipes';

	let {
		title,
		values,
		hasPicture,
		onfill
	}: {
		title: string;
		values: () => RecipeDraft;
		hasPicture: boolean;
		/** Puts the answer in the empty fields and returns their names. */
		onfill: (filled: Filled) => string[];
	} = $props();

	let busy = $state(false);
	let error = $state('');
	let names = $state<string[] | null>(null);

	async function fill() {
		busy = true;
		error = '';
		names = null;
		try {
			names = onfill(await aiFill(values(), hasPicture));
		} catch (e) {
			error = (e as Error).message;
		} finally {
			busy = false;
		}
	}
</script>

<div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
	<Button variant="outline" class="bg-card" disabled={busy || !title.trim()} onclick={fill}>
		<MovingIcon icon={Sparkles} animate={busy} />
		{busy ? t('Searching the web…') : t('AI fill')}
	</Button>
	<p class="min-w-48 flex-1 text-moss" aria-live="polite">
		{#if error}
			<span class="text-lingon">{error}</span>
		{:else if names?.length}
			{t('Filled in: {fields}. Times may be estimates. Check, then save.', {
				fields: names.join(', ').toLowerCase()
			})}
		{:else if names}
			{t('Found nothing to add.')}
		{:else}
			{t('Finds a picture, link, times and whatever else is empty.')}
		{/if}
	</p>
</div>
