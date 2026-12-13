<!-- On a recipe's label: my stars, "Made today", "Made on…" and the days I made it. -->
<script lang="ts">
	import CalendarCheck from '@jis3r/icons/icons/calendar-check';
	import CalendarDays from '@jis3r/icons/icons/calendar-days';
	import ChevronDown from '@jis3r/icons/icons/chevron-down';
	import X from '@jis3r/icons/icons/x';
	import Button from './Button.svelte';
	import { lang, t } from './lang.svelte';
	import { pop, shift, unfold } from './motion';
	import MovingIcon from './MovingIcon.svelte';
	import { markCooked, rateRecipe, today, unmarkCooked, type Cooking } from './recipes';
	import Stars from './Stars.svelte';

	let { id, log = $bindable() }: { id: number; log: Cooking } = $props();
	let error = $state('');
	let showDays = $state(false);
	const times = $derived(log.cooked.length);
	const madeToday = $derived(log.cooked.includes(today()));
	const day = (d: string) =>
		new Date(d + 'T12:00').toLocaleDateString(lang.locale, {
			day: 'numeric',
			month: 'short',
			year: 'numeric'
		});

	async function run(call: Promise<Cooking>) {
		error = '';
		try {
			log = await call;
		} catch (e) {
			error = (e as Error).message;
		}
	}
</script>

<div class="flex flex-wrap items-center gap-x-4 gap-y-3">
	<Stars
		value={log.stars}
		size={30}
		label={t('My stars')}
		onrate={(stars: number | null) => {
			log = { ...log, stars };
			void run(rateRecipe(id, stars));
		}}
	/>
	<div class="flex gap-2">
		<Button
			class="bg-on text-field hover:bg-on/85 disabled:opacity-100"
			disabled={madeToday}
			onclick={() => run(markCooked(id, today()))}
		>
			<MovingIcon icon={CalendarCheck} animate={madeToday} />
			{madeToday ? t('Made today') : t('I made it today')}
		</Button>
		<!-- All of it is the date field: it opens the device's own calendar. -->
		<label
			class="relative inline-flex h-11 items-center gap-2 rounded-xl border-2 border-on/45 px-3.5 font-medium transition hover:border-on has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-active:scale-97"
		>
			<MovingIcon icon={CalendarDays} />
			{t('Made on…')}
			<input
				type="date"
				name="made_on"
				class="absolute inset-0 w-full cursor-pointer opacity-0"
				aria-label={t('Day I made it')}
				max={today()}
				onclick={(e) => e.currentTarget.showPicker?.()}
				onchange={(e) => {
					const on = e.currentTarget.value;
					if (on) void run(markCooked(id, on)).then(() => (showDays = true));
				}}
			/>
		</label>
	</div>
</div>

{#if error}<p class="mt-3 font-semibold" role="alert">{error}</p>{/if}

{#if times}
	<button
		type="button"
		class="mt-2 -ml-1 flex h-9 items-center gap-1 rounded-md px-1 text-left"
		aria-expanded={showDays}
		onclick={() => (showDays = !showDays)}
	>
		{times === 1
			? t('Made once, {day}', { day: day(log.cooked[0]) })
			: t('Made {n} times, last {day}', { n: times, day: day(log.cooked[0]) })}
		<span class={['flex transition-transform duration-250 ease-out', showDays && 'rotate-180']}>
			<MovingIcon icon={ChevronDown} />
		</span>
	</button>
	{#if showDays}
		<ul class="flex flex-wrap gap-1.5 pt-1" transition:unfold>
			{#each log.cooked as d (d)}
				<li
					class="flex items-center rounded-full border border-on/45 py-0.5 pr-0.5 pl-3 text-sm"
					in:pop
					out:pop
					animate:shift
				>
					{day(d)}
					<button
						class="grid size-8 place-items-center rounded-full hover:bg-on/15"
						aria-label={t('Remove {name}', { name: day(d) })}
						onclick={() => run(unmarkCooked(id, d))}
					>
						<MovingIcon icon={X} size={14} />
					</button>
				</li>
			{/each}
		</ul>
	{/if}
{:else}
	<p class="mt-2 flex h-9 items-center">{t('Not made yet.')}</p>
{/if}
