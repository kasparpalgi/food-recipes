<!-- My taste: the text that goes with every AI suggestion. Saved as soon as you leave the box. -->
<script lang="ts">
	import { t } from './lang.svelte';
	import { getTaste, saveTaste } from './suggest';

	let taste = $state('');
	let saved = $state(false);
	let error = $state('');
	const fail = (e: Error) => void (error = e.message);
	getTaste().then((r) => (taste = r.taste), fail);

	async function keep() {
		saved = false;
		error = '';
		await saveTaste(taste).then(() => (saved = true), fail);
	}
</script>

<label class="caption">
	{t('My taste, sent with every suggestion')}
	<textarea
		class="input field-sizing-content min-h-28"
		maxlength="2000"
		bind:value={taste}
		onchange={keep}></textarea>
	<span class={['empty:hidden', error && 'text-lingon']} role="status">
		{#if error}{error}{:else if saved}{t('Saved.')}{/if}
	</span>
</label>
