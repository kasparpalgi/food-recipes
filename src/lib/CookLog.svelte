<!-- On the recipe page: my stars, "Made today", "Made on…" and the days I made it. -->
<script lang="ts">
	import CalendarCheck from '@jis3r/icons/icons/calendar-check';
	import CalendarDays from '@jis3r/icons/icons/calendar-days';
	import X from '@jis3r/icons/icons/x';
	import { untrack } from 'svelte';
	import { scale } from 'svelte/transition';
	import { Button } from './components/ui/button';
	import { lang, t } from './lang.svelte';
	import { markCooked, rateRecipe, today, unmarkCooked, type Cooking } from './recipes';
	import Stars from './Stars.svelte';

	let { id, cooking }: { id: number; cooking: Cooking } = $props();
	// A copy the buttons update from each answer; the page remounts it for another recipe.
	let c = $state(untrack(() => ({ ...cooking })));
	let error = $state('');
	let picking = $state(false);
	const madeToday = $derived(c.cooked.includes(today()));
	const day = (d: string) =>
		new Date(d + 'T12:00').toLocaleDateString(lang.locale, {
			day: 'numeric',
			month: 'short',
			year: 'numeric'
		});

	async function run(call: Promise<Cooking>) {
		error = '';
		try {
			c = await call;
		} catch (e) {
			error = (e as Error).message;
		}
	}
</script>

<section class="mt-6 rounded-2xl border bg-card p-4">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<Stars
			value={c.stars}
			size={28}
			label={t('My stars')}
			onrate={(stars: number | null) => {
				c.stars = stars;
				void run(rateRecipe(id, stars));
			}}
		/>
		<div class="flex gap-2">
			<Button
				variant={madeToday ? 'secondary' : 'default'}
				class="h-10 rounded-xl px-3.5"
				disabled={madeToday}
				onclick={() => run(markCooked(id, today()))}
			>
				<span aria-hidden="true"><CalendarCheck size={18} animate={madeToday} /></span>
				{madeToday ? t('Made today') : t('I made it today')}
			</Button>
			<Button
				variant="outline"
				class="h-10 rounded-xl px-3"
				aria-expanded={picking}
				onclick={() => (picking = !picking)}
			>
				<span aria-hidden="true"><CalendarDays size={18} /></span>
				{t('Made on…')}
			</Button>
		</div>
	</div>

	{#if picking}
		<label class="mt-3 flex items-center gap-3 text-sm" transition:scale={{ start: 0.96 }}>
			{t('Day I made it')}
			<input
				type="date"
				class="rounded-lg border bg-background px-3 py-2"
				max={today()}
				onchange={(e) => {
					const on = e.currentTarget.value;
					if (on) void run(markCooked(id, on)).then(() => (picking = false));
				}}
			/>
		</label>
	{/if}

	{#if error}<p class="mt-3 text-sm text-lingon">{error}</p>{/if}

	{#if c.cooked.length}
		<p class="mt-4 text-sm text-moss">
			{c.cooked.length === 1 ? t('Made once') : t('Made {n} times', { n: c.cooked.length })}
		</p>
		<ul class="mt-1.5 flex flex-wrap gap-1.5">
			{#each c.cooked as d (d)}
				<li
					class="flex items-center rounded-full bg-muted py-1 pr-1 pl-3 text-sm tabular-nums"
					transition:scale={{ start: 0.8, duration: 200 }}
				>
					{day(d)}
					<button
						class="ml-1 rounded-full p-1 text-moss hover:bg-background hover:text-lingon"
						aria-label={t('Remove {name}', { name: day(d) })}
						onclick={() => run(unmarkCooked(id, d))}
					>
						<X size={14} />
					</button>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="mt-4 text-sm text-moss">{t('Not made yet.')}</p>
	{/if}
</section>
