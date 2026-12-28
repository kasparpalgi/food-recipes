<!-- How much of one ingredient. Tapped, it takes how much of it I have, and the rest follows. -->
<script lang="ts">
	import { t } from './lang.svelte';
	import { roll } from './motion';

	let {
		text,
		name,
		picked,
		onhave
	}: {
		/** "500 g". */
		text: string;
		/** The food. */
		name: string;
		/** The others are worked out from this one. */
		picked: boolean;
		/** Whether what was typed says how much. Left out: there is no amount to go by. */
		onhave?: (typed: string) => boolean;
	} = $props();
	/** null: not typing. */
	let typed = $state<string | null>(null);
	let wrong = $state(false);

	function done() {
		wrong = !!typed?.trim() && !onhave?.(typed);
		if (!wrong) typed = null;
	}
	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'Enter') done();
		if (e.key === 'Escape') {
			typed = null;
			wrong = false;
		}
	}
</script>

{#snippet rolling()}
	<span class="grid justify-items-end overflow-hidden">
		{#key text}
			<span class="col-start-1 row-start-1" in:roll out:roll>{text}</span>
		{/key}
	</span>
{/snippet}

{#if typed !== null}
	<input
		class={['input -my-1.5 h-9 w-24 px-2 text-right', wrong && 'border-lingon']}
		inputmode="decimal"
		enterkeyhint="done"
		maxlength="20"
		placeholder={text}
		aria-label={t('How much do you have? {name}', { name })}
		aria-invalid={wrong}
		bind:value={typed}
		{@attach (input: HTMLInputElement) => input.focus()}
		onblur={done}
		{onkeydown}
	/>
{:else if onhave}
	<button
		type="button"
		class={[
			'-my-2 min-w-9 self-start rounded-md py-2 text-right font-semibold underline decoration-dotted decoration-1 underline-offset-4 transition active:scale-94',
			picked ? 'bg-saffron px-1.5 text-navy' : 'hover:decoration-solid'
		]}
		aria-label={t('{amount} {name}: enter how much you have', { amount: text, name })}
		onclick={() => (typed = '')}
	>
		{@render rolling()}
	</button>
{:else}
	<span class="font-semibold">{@render rolling()}</span>
{/if}
