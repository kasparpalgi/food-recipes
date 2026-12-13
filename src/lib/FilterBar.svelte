<!-- Search and filters for the list. The page keeps them in the URL; this only edits them. -->
<script lang="ts" module>
	const CLEAR = { prep: null, total: null, stars: null, idle: null, tags: [], not: [] };
	const IDLE = [7, 14, 30, 60, 90];
</script>

<script lang="ts">
	import Search from '@jis3r/icons/icons/search';
	import SlidersHorizontal from '@jis3r/icons/icons/sliders-horizontal';
	import X from '@jis3r/icons/icons/x';
	import { slide } from 'svelte/transition';
	import { Button } from './components/ui/button';
	import { Input } from './components/ui/input';
	import { Slider } from './components/ui/slider';
	import { activeCount, cycleTag, type Filters } from './filters';
	import { t } from './lang.svelte';
	import Stars from './Stars.svelte';
	import { EQUIPMENT, STARTER_TAGS } from './tags';

	let {
		filters: f,
		tags,
		onchange
	}: { filters: Filters; tags: string[]; onchange: (f: Filters) => void } = $props();

	let open = $state(false);
	/** The slider value while a finger is still on it. */
	let live = $state<{ prep?: number; total?: number }>({});
	// Drop it once the URL has the new value, not on release: until then f is still the old one.
	$effect(() => {
		void [f.prep, f.total];
		live = {};
	});
	let timer: ReturnType<typeof setTimeout>;
	const set = (patch: Partial<Filters>) => onchange({ ...f, ...patch });
	const count = $derived(activeCount(f));
	const tagList = $derived(
		[...new Set([...STARTER_TAGS, ...tags, ...f.tags, ...f.not])].filter(
			(tag) => !EQUIPMENT.includes(tag)
		)
	);
</script>

{#snippet time(key: 'prep' | 'total', label: string, max: number)}
	{@const value = live[key] ?? f[key] ?? max}
	<label class="block">
		<span class="flex justify-between text-sm">
			{label}
			<b class="font-semibold tabular-nums">{value < max ? `${value} min` : t('Any')}</b>
		</span>
		<Slider
			type="single"
			class="mt-3"
			min={5}
			{max}
			step={5}
			{value}
			onValueChange={(v: number) => (live[key] = v)}
			onValueCommit={(v: number) => set({ [key]: v >= max ? null : v })}
		/>
	</label>
{/snippet}

{#snippet chip(tag: string)}
	{@const state = f.tags.includes(tag) ? 'need' : f.not.includes(tag) ? 'not' : 'off'}
	<button
		type="button"
		aria-pressed={state !== 'off'}
		class={[
			'rounded-full border px-3 py-1.5 text-sm transition-all duration-200 active:scale-95',
			state === 'need' && 'border-chanterelle bg-chanterelle font-medium text-primary',
			state === 'not' && 'border-lingon/40 bg-lingon/8 text-lingon line-through',
			state === 'off' && 'bg-card hover:border-moss/60'
		]}
		onclick={() => onchange(cycleTag(f, tag))}
	>
		<span class="sr-only">
			{state === 'need' ? t('Needs') : state === 'not' ? t('Without') : ''}
		</span>
		{t(tag)}
	</button>
{/snippet}

<div class="sticky top-0 z-10 -mx-4 bg-background/90 px-4 pt-3 pb-2 backdrop-blur">
	<div class="flex gap-2">
		<label class="relative flex-1">
			<span class="sr-only">{t('Search recipes')}</span>
			<span aria-hidden="true" class="absolute top-1/2 left-3 z-1 -translate-y-1/2 text-moss">
				<Search size={18} />
			</span>
			<Input
				type="search"
				class="h-11 rounded-xl bg-card pl-10 text-base"
				placeholder={t('Search recipes')}
				value={f.q}
				oninput={(e: Event & { currentTarget: HTMLInputElement }) => {
					clearTimeout(timer);
					const q = e.currentTarget.value;
					timer = setTimeout(() => set({ q: q.trim() }), 250);
				}}
			/>
		</label>
		<Button
			variant={count ? 'default' : 'outline'}
			class="h-11 rounded-xl px-3.5"
			aria-expanded={open}
			onclick={() => (open = !open)}
		>
			<span aria-hidden="true"><SlidersHorizontal size={18} animate={open} /></span>
			{t('Filters')}{count ? ` ${count}` : ''}
		</Button>
	</div>
</div>

{#if open}
	<div
		transition:slide={{ duration: 220 }}
		class="mt-3 space-y-5 rounded-2xl border bg-card p-4 shadow-[0_12px_30px_-18px_rgb(30_51_40/0.45)]"
	>
		<div class="grid gap-5 sm:grid-cols-2">
			{@render time('prep', t('Prep at most'), 120)}
			{@render time('total', t('Prep and cook at most'), 240)}
		</div>

		<div class="flex flex-wrap items-end justify-between gap-3">
			<div>
				<p class="text-sm">{t('At least')}</p>
				<Stars
					value={f.stars}
					size={22}
					label={t('At least this many stars')}
					onrate={(stars: number | null) => set({ stars })}
				/>
				<div
					class="mt-1 flex rounded-lg bg-muted p-0.5 text-sm"
					role="group"
					aria-label={t('Whose stars')}
				>
					{#each [false, true] as everyone (everyone)}
						<button
							type="button"
							aria-pressed={f.everyone === everyone}
							class={[
								'flex-1 rounded-md px-2.5 py-1.5 transition-colors',
								f.everyone === everyone ? 'bg-card font-semibold shadow-sm' : 'text-moss'
							]}
							onclick={() => set({ everyone })}
						>
							{everyone ? t("Everyone's") : t('Mine')}
						</button>
					{/each}
				</div>
			</div>
			<div>
				<p class="text-sm">{t('Not made for')}</p>
				<div class="mt-1 flex rounded-lg bg-muted p-0.5 text-sm">
					{#each IDLE as d (d)}
						<button
							type="button"
							aria-pressed={f.idle === d}
							class={[
								'rounded-md px-2.5 py-1.5 tabular-nums transition-colors',
								f.idle === d ? 'bg-card font-semibold shadow-sm' : 'text-moss'
							]}
							onclick={() => set({ idle: f.idle === d ? null : d })}
						>
							{t('{n} d', { n: d })}
						</button>
					{/each}
				</div>
			</div>
		</div>

		<div>
			<p class="text-sm">{t('Tags')}</p>
			<p class="text-xs text-moss">{t('Tap once to need a tag, twice to leave it out.')}</p>
			<div class="mt-2 flex flex-wrap gap-1.5">
				{#each tagList as tag (tag)}{@render chip(tag)}{/each}
			</div>
		</div>
		<div>
			<p class="text-sm">{t('Equipment')}</p>
			<div class="mt-2 flex flex-wrap gap-1.5">
				{#each EQUIPMENT as tag (tag)}{@render chip(tag)}{/each}
			</div>
		</div>

		{#if count}
			<Button variant="ghost" class="-ml-2 text-moss" onclick={() => onchange({ ...f, ...CLEAR })}>
				<span aria-hidden="true"><X size={16} /></span>
				{t('Clear filters')}
			</Button>
		{/if}
	</div>
{/if}
