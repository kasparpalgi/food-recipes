<!-- All filters but the search. The page keeps them in the URL; this only edits them. -->
<script lang="ts" module>
	const CLEAR = {
		prep: null,
		total: null,
		stars: null,
		idle: null,
		tags: [],
		not: [],
		flags: []
	};
	const IDLE = [7, 14, 30, 60, 90];
</script>

<script lang="ts">
	import X from '@jis3r/icons/icons/x';
	import Button from './Button.svelte';
	import { Slider } from './components/ui/slider';
	import { activeCount, cycleTag, type Filters } from './filters';
	import FlagPick from './FlagPick.svelte';
	import { countryName } from './flags';
	import { lang, t } from './lang.svelte';
	import { unfold } from './motion';
	import MovingIcon from './MovingIcon.svelte';
	import Pick from './Pick.svelte';
	import Stars from './Stars.svelte';
	import { EQUIPMENT, STARTER_TAGS } from './tags';

	let {
		filters: f,
		tags,
		flags,
		guest = false,
		onchange
	}: {
		filters: Filters;
		tags: string[];
		/** Country codes of the flags in the titles. */
		flags: string[];
		/** Logged out: stars are everyone's average, and there are no days made. */
		guest?: boolean;
		onchange: (f: Filters) => void;
	} = $props();

	/** The slider value while a finger is still on it. */
	let live = $state<{ prep?: number; total?: number }>({});
	// Drop it once the URL has the new value, not on release: until then f is still the old one.
	$effect(() => {
		void [f.prep, f.total];
		live = {};
	});
	const set = (patch: Partial<Filters>) => onchange({ ...f, ...patch });
	const tagList = $derived(
		[...new Set([...STARTER_TAGS, ...tags, ...f.tags, ...f.not])].filter(
			(tag) => !EQUIPMENT.includes(tag)
		)
	);
	const countries = $derived(
		[...new Set([...flags, ...f.flags])].sort((a, b) =>
			countryName(a, lang.now).localeCompare(countryName(b, lang.now), lang.now)
		)
	);
	const toggleCountry = (code: string) =>
		set({
			flags: f.flags.includes(code) ? f.flags.filter((c) => c !== code) : [...f.flags, code]
		});
</script>

{#snippet time(key: 'prep' | 'total', label: string, max: number)}
	{@const value = live[key] ?? f[key] ?? max}
	<label class="block">
		<span class="flex justify-between gap-2 text-sm">
			{label}
			<b class="font-semibold tabular-nums">{value < max ? `${value} min` : t('Any')}</b>
		</span>
		<Slider
			type="single"
			class="mt-4"
			min={5}
			{max}
			step={5}
			{value}
			onValueChange={(v: number) => (live[key] = v)}
			onValueCommit={(v: number) => set({ [key]: v >= max ? null : v })}
		/>
	</label>
{/snippet}

{#snippet chips(title: string, list: string[], hint = '')}
	<div>
		<p class="text-sm">
			{title}
			{#if hint}<span class="text-steel">{hint}</span>{/if}
		</p>
		<div class="mt-2 flex flex-wrap gap-1.5">
			{#each list as tag (tag)}
				{@const state = f.tags.includes(tag) ? 'need' : f.not.includes(tag) ? 'not' : 'off'}
				<button
					type="button"
					aria-pressed={state !== 'off'}
					class={[
						'rounded-full border px-3 py-1.5 text-sm transition duration-200 active:scale-92',
						state === 'need' && 'border-saffron bg-saffron font-medium text-navy',
						state === 'not' && 'border-lingon/40 bg-lingon/8 text-lingon line-through',
						state === 'off' && 'bg-background hover:border-steel'
					]}
					onclick={() => onchange(cycleTag(f, tag))}
				>
					<span class="sr-only">
						{state === 'need' ? t('Needs') : state === 'not' ? t('Without') : ''}
					</span>
					{t(tag)}
				</button>
			{/each}
		</div>
	</div>
{/snippet}

<section transition:unfold aria-label={t('Filters')}>
	<div
		class="mt-2 grid gap-6 rounded-xl border bg-card p-4 md:p-6 lg:grid-cols-[19rem_1fr] lg:gap-10"
	>
		<div class="grid content-start gap-6 sm:grid-cols-2 lg:grid-cols-1">
			{@render time('prep', t('Prep at most'), 120)}
			{@render time('total', t('Prep and cook at most'), 240)}
			<div>
				<p class="text-sm">{t('At least')}</p>
				<div class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
					<Stars
						value={f.stars}
						size={24}
						label={t('At least this many stars')}
						onrate={(stars: number | null) => set({ stars })}
					/>
					{#if guest}<span class="text-sm text-steel">{t('Average')}</span>{:else}<Pick
							label={t('Whose stars')}
							options={[
								['mine', t('Mine')],
								['average', t('Average')],
								['nobody', t("Everyone's")]
							]}
							value={f.rated}
							onpick={(rated: Filters['rated']) => set({ rated })}
						/>{/if}
				</div>
				{#if f.rated === 'nobody' && !guest}
					<div class="text-sm" transition:unfold>
						{#if f.stars}
							<p class="pt-2 text-steel">
								{f.stars === 1
									? t('Nobody gave it less than 1 star.')
									: t('Nobody gave it less than {n} stars.', { n: f.stars })}
							</p>
						{/if}
						<label class="flex min-h-11 items-center gap-2">
							<input
								type="checkbox"
								name="all"
								class="size-5"
								checked={f.all}
								onchange={(e) => set({ all: e.currentTarget.checked })}
							/>
							{t('Only if everyone has rated it')}
						</label>
					</div>
				{/if}
			</div>
			<div class={[guest && 'hidden']}>
				<p class="mb-2 text-sm">{t('Not made for')}</p>
				<Pick
					label={t('Not made for')}
					options={IDLE.map((d) => [d, t('{n} d', { n: d })])}
					value={f.idle}
					onpick={(d: number) => set({ idle: f.idle === d ? null : d })}
				/>
			</div>
		</div>
		<div class="grid content-start gap-6">
			{@render chips(t('Tags'), tagList, t('Tap once to need a tag, twice to leave it out.'))}
			{@render chips(t('Equipment'), EQUIPMENT)}
			{#if countries.length}
				<FlagPick
					label={t('Country')}
					codes={countries}
					shown={countries}
					picked={f.flags}
					onpick={toggleCountry}
				/>
			{/if}
			{#if activeCount(f)}
				<Button
					variant="ghost"
					class="-ml-3 justify-self-start px-3 text-steel"
					onclick={() => onchange({ ...f, ...CLEAR })}
				>
					<MovingIcon icon={X} />
					{t('Clear filters')}
				</Button>
			{/if}
		</div>
	</div>
</section>
