<!-- Search, and the button that opens the filters. The page keeps both in the URL. -->
<script lang="ts">
	import Search from '@jis3r/icons/icons/search';
	import SlidersHorizontal from '@jis3r/icons/icons/sliders-horizontal';
	import Button from './Button.svelte';
	import { activeCount, type Filters } from './filters';
	import { t } from './lang.svelte';
	import { pop } from './motion';
	import MovingIcon from './MovingIcon.svelte';

	let {
		filters: f,
		open = $bindable(),
		onchange
	}: { filters: Filters; open: boolean; onchange: (f: Filters) => void } = $props();

	let timer: ReturnType<typeof setTimeout>;
	const count = $derived(activeCount(f));
</script>

<div class="flex w-full gap-2 md:w-[26rem] lg:w-[32rem]">
	<label class="relative flex-1">
		<span class="sr-only">{t('Search recipes')}</span>
		<span class="absolute inset-y-0 left-3.5 z-1 flex items-center text-moss">
			<MovingIcon icon={Search} />
		</span>
		<input
			type="search"
			name="q"
			class="input h-11 pl-10.5"
			placeholder={t('Search recipes')}
			value={f.q}
			oninput={(e) => {
				clearTimeout(timer);
				const q = e.currentTarget.value;
				timer = setTimeout(() => onchange({ ...f, q: q.trim() }), 250);
			}}
		/>
	</label>
	<Button
		variant={open ? 'default' : 'outline'}
		class="bg-card px-3.5 aria-expanded:bg-primary aria-expanded:text-primary-foreground"
		aria-expanded={open}
		onclick={() => (open = !open)}
	>
		<MovingIcon icon={SlidersHorizontal} animate={open} />
		{t('Filters')}
		{#if count}
			<span
				class="grid size-5.5 place-items-center rounded-full bg-chanterelle text-sm text-spruce tabular-nums"
				in:pop={{ start: 0.4 }}
				out:pop={{ start: 0.4 }}
			>
				{count}
			</span>
		{/if}
	</Button>
</div>
