<script lang="ts">
	import ChevronLeft from '@jis3r/icons/icons/chevron-left';
	import ChevronRight from '@jis3r/icons/icons/chevron-right';
	import ShoppingCart from '@jis3r/icons/icons/shopping-cart';
	import X from '@jis3r/icons/icons/x';
	import { resolve } from '$app/paths';
	import {
		addDays,
		Button,
		dayMonth,
		getPlan,
		listRecipes,
		mondayOf,
		planRecipe,
		sevenDays,
		shopDays,
		t,
		today,
		unplan,
		weekday,
		type Planned,
		type RecipeSummary
	} from '#lib';

	const now = today();
	let monday = $state(mondayOf(now));
	const days = $derived(sevenDays(monday));
	const sunday = $derived(days[6]);
	let plan = $state<Planned[] | null>(null);
	let recipes = $state<RecipeSummary[]>([]);
	let error = $state('');
	let busy = $state(false);

	// Days gone by are not shopped for.
	const coming = $derived((plan ?? []).filter((p) => p.day >= now));
	const unlisted = $derived(coming.filter((p) => !p.listed).length);

	const fail = (e: Error) => void (error = e.message);
	listRecipes()
		.then((r) => (recipes = r))
		.catch(fail);

	// Drop an answer for a week that is no longer on screen.
	$effect(() => {
		const from = monday;
		getPlan(from, sunday)
			.then((p) => from === monday && (plan = p))
			.catch(fail);
	});

	async function run(call: () => Promise<unknown>) {
		busy = true;
		error = '';
		try {
			await call();
			plan = await getPlan(monday, sunday);
		} catch (e) {
			fail(e as Error);
		}
		busy = false;
	}

	function go(n: number) {
		plan = null;
		monday = addDays(monday, n);
	}
	const arrow = 'grid size-11 place-items-center rounded-full border bg-card hover:bg-muted';
</script>

<svelte:head><title>{t('Week plan')}</title></svelte:head>

<main class="mx-auto max-w-2xl px-4 pb-6">
	<header class="flex items-end justify-between gap-3 pt-8 pb-4">
		<div>
			<h1 class="text-4xl leading-none">{t('Week')}</h1>
			<p class="mt-2 text-sm text-moss tabular-nums">{dayMonth(monday)} – {dayMonth(sunday)}</p>
		</div>
		<div class="flex gap-2">
			<button class={arrow} aria-label={t('Week before')} disabled={busy} onclick={() => go(-7)}>
				<ChevronLeft size={20} />
			</button>
			<button class={arrow} aria-label={t('Week after')} disabled={busy} onclick={() => go(7)}>
				<ChevronRight size={20} />
			</button>
		</div>
	</header>

	{#if error}<p class="mb-4 text-lingon">{error}</p>{/if}

	<ol class="divide-y">
		{#each days as day (day)}
			<li class={['py-3', day < now && 'opacity-60']}>
				<div class="flex items-center justify-between gap-3">
					<h2 class="text-lg">
						{weekday(day)}
						<span class="ml-1 text-sm font-normal text-moss">
							{day === now ? t('today') : dayMonth(day)}
						</span>
					</h2>
					<!-- The phone's own picker: big rows, one thumb. -->
					<select
						class="h-11 w-32 rounded-xl border bg-card px-3 text-base"
						aria-label={t('Add a dish: {day}', { day: weekday(day) })}
						disabled={busy || !plan}
						onchange={(e) => {
							const id = Number(e.currentTarget.value);
							e.currentTarget.value = '';
							void run(() => planRecipe(day, id));
						}}
					>
						<option value="">{t('Add dish')}</option>
						{#each recipes as r (r.id)}<option value={r.id}>{r.title}</option>{/each}
					</select>
				</div>
				<ul>
					{#each (plan ?? []).filter((p) => p.day === day) as p (p.id)}
						<li class="flex items-center gap-2">
							<a
								class="flex-1 py-2.5 text-lg leading-snug hover:underline"
								href={resolve('/recipes/[id]', { id: String(p.recipe_id) })}
							>
								{p.title}
								{#if p.servings}
									<span class="text-sm text-moss">
										{p.servings === 1 ? t('1 serving') : t('{n} servings', { n: p.servings })}
									</span>
								{/if}
							</a>
							<button
								class="grid size-11 place-items-center rounded-full text-moss hover:text-lingon"
								aria-label={t('Take off {day}: {name}', { day: weekday(day), name: p.title })}
								disabled={busy}
								onclick={() => run(() => unplan(p.id))}
							>
								<X size={18} />
							</button>
						</li>
					{/each}
				</ul>
			</li>
		{/each}
	</ol>

	{#if coming.length}
		<div class="sticky bottom-16 bg-background/90 py-3 backdrop-blur">
			{#if unlisted}
				<Button
					class="h-12 w-full rounded-xl text-base"
					disabled={busy}
					onclick={() => run(() => shopDays(monday > now ? monday : now, sunday))}
				>
					<span aria-hidden="true"><ShoppingCart size={18} /></span>
					{unlisted === 1
						? t('Add the week to the list (1 dish)')
						: t('Add the week to the list ({n} dishes)', { n: unlisted })}
				</Button>
			{:else}
				<Button
					variant="secondary"
					class="h-12 w-full rounded-xl text-base"
					href={resolve('/shopping')}
				>
					{t('All on the list. Open it')}
				</Button>
			{/if}
		</div>
	{/if}
</main>
