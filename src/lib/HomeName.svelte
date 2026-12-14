<!-- The open home's name, and changing it. -->
<script lang="ts">
	import Button from './Button.svelte';
	import { t } from './lang.svelte';

	let {
		name,
		disabled,
		onrename
	}: { name: string; disabled: boolean; onrename: (name: string) => Promise<boolean> } = $props();
	/** What is typed; null when not changing it. */
	let typed = $state<string | null>(null);
</script>

{#if typed === null}
	<div class="flex items-center justify-between gap-3">
		<h2 class="min-w-0 text-2xl wrap-anywhere">{name}</h2>
		<Button variant="ghost" class="-mr-3 px-3 text-steel" onclick={() => (typed = name)}>
			{t('Rename')}
		</Button>
	</div>
{:else}
	<form
		class="flex gap-2"
		onsubmit={async (e) => {
			e.preventDefault();
			if (await onrename(typed ?? '')) typed = null;
		}}
	>
		<input
			class="input"
			name="home"
			aria-label={t('Name of the home')}
			maxlength="40"
			autocomplete="off"
			required
			{@attach (input: HTMLInputElement) => input.focus()}
			bind:value={typed}
		/>
		<Button type="submit" {disabled}>{t('Save')}</Button>
	</form>
{/if}
