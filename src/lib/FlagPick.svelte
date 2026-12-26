<!-- Countries to tap on or off. Typing the first letters narrows them down; Enter takes the first. -->
<script lang="ts">
	import { countryName, findCountries, flagOf } from './flags';
	import { lang, t } from './lang.svelte';

	let {
		label,
		codes,
		shown,
		picked,
		onpick
	}: {
		label: string;
		/** The ones to find. */
		codes: string[];
		/** The ones to show before anything is typed. */
		shown: string[];
		picked: string[];
		onpick: (code: string) => void;
	} = $props();

	let typed = $state('');
	const list = $derived(typed.trim() ? findCountries(codes, typed, lang.now).slice(0, 12) : shown);

	function pick(code: string) {
		typed = '';
		onpick(code);
	}
	function enter(e: KeyboardEvent) {
		if (e.key !== 'Enter' || e.isComposing) return;
		e.preventDefault(); // Not the form's save.
		if (typed.trim() && list.length) pick(list[0]);
	}
</script>

<div>
	<label class="caption">
		{label}
		<input
			class="input md:max-w-80"
			autocomplete="off"
			placeholder={t('Type the first letters')}
			bind:value={typed}
			onkeydown={enter}
		/>
	</label>
	<div class="mt-2 flex flex-wrap gap-1.5 empty:hidden" role="group" aria-label={label}>
		{#each list as code (code)}
			<button
				type="button"
				aria-pressed={picked.includes(code)}
				class={[
					'rounded-full border px-3 py-1.5 text-sm transition duration-200 active:scale-92',
					picked.includes(code)
						? 'border-saffron bg-saffron font-medium text-navy'
						: 'bg-background hover:border-steel'
				]}
				onclick={() => pick(code)}
			>
				<span aria-hidden="true">{flagOf(code)}</span>
				{countryName(code, lang.now)}
			</button>
		{/each}
	</div>
	{#if typed.trim() && !list.length}
		<p class="mt-2 text-sm text-steel" role="status">{t('No such country.')}</p>
	{/if}
</div>
