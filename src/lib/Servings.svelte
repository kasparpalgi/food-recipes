<!-- For how many: fewer, more. After an amount of my own it may be 3,2; a tap goes to a whole one. -->
<script lang="ts">
	import Minus from '@jis3r/icons/icons/minus';
	import Plus from '@jis3r/icons/icons/plus';
	import { t } from './lang.svelte';
	import { roll } from './motion';
	import MovingIcon from './MovingIcon.svelte';
	import { servingsText } from './plan';

	let { value, onpick }: { value: number; onpick: (servings: number) => void } = $props();
	const shown = $derived(Number(value.toFixed(1)));
	const text = $derived(servingsText(value));
	const round =
		'grid size-11 place-items-center rounded-full bg-tint transition active:scale-90 disabled:opacity-40';
</script>

<div class="mt-3 flex items-center gap-1">
	<button
		class={round}
		aria-label={t('Fewer servings')}
		disabled={shown <= 1}
		onclick={() => onpick(Math.ceil(shown) - 1)}
	>
		<MovingIcon icon={Minus} />
	</button>
	<span class="grid min-w-32 justify-items-center overflow-hidden" role="status">
		{#key text}
			<span class="col-start-1 row-start-1" in:roll out:roll>{text}</span>
		{/key}
	</span>
	<button
		class={round}
		aria-label={t('More servings')}
		onclick={() => onpick(Math.floor(shown) + 1)}
	>
		<MovingIcon icon={Plus} />
	</button>
</div>
