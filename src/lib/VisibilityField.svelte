<!-- In the recipe form: who sees it. Public by default; private to the household picks its homes. -->
<script lang="ts">
	import HomesField from './HomesField.svelte';
	import { t } from './lang.svelte';
	import type { Visibility } from './recipes';

	let { value = $bindable(), homes = $bindable() }: { value: Visibility; homes: number[] } =
		$props();
	const choices: [Visibility, string][] = [
		['public', 'Public'],
		['homes', 'Private to household'],
		['me', 'Private to me']
	];
</script>

<fieldset class="md:col-span-2">
	<legend class="text-sm text-steel">{t('Who sees it')}</legend>
	<div class="flex flex-wrap gap-x-6">
		{#each choices as [key, text] (key)}
			<label class="flex min-h-11 items-center gap-2">
				<input type="radio" name="visibility" class="size-5" value={key} bind:group={value} />
				{t(text)}
			</label>
		{/each}
	</div>
	<p class="text-sm text-steel">
		{value === 'public'
			? t('Everyone in your homes, and anyone with its link.')
			: value === 'homes'
				? t('Only the people in its homes.')
				: t('Only you.')}
	</p>
</fieldset>
{#if value === 'homes'}<HomesField bind:value={homes} />{/if}
