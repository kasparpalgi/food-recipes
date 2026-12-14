<script lang="ts">
	import Check from '@jis3r/icons/icons/check';
	import ChevronLeft from '@jis3r/icons/icons/chevron-left';
	import ChevronRight from '@jis3r/icons/icons/chevron-right';
	import Plus from '@jis3r/icons/icons/plus';
	import ShoppingCart from '@jis3r/icons/icons/shopping-cart';
	import { resolve } from '$app/paths';
	import {
		addDays,
		Button,
		DayDish,
		dayMonth,
		getPlan,
		inTurn,
		listRecipes,
		mondayOf,
		MovingIcon,
		planRecipe,
		pop,
		roll,
		sevenDays,
		shift,
		shopDays,
		t,
		today,
		unplan,
		weekday,
		type ListedRecipe,
		type Planned
	} from '#lib';

	const now = today();
	let monday = $state(mondayOf(now));
	const days = $derived(sevenDays(monday));
	const sunday = $derived(days[6]);
	let plan = $state.raw<Planned[] | null>(null);
	let recipes = $state.raw<ListedRecipe[]>([]);
	let error = $state('');
	let busy = $state(false);

	// Days gone by are not shopped for, nor what was made without a plan.
	const coming = $derived((plan ?? []).filter((p) => p.day >= now && p.id !== null));
	const unlisted = $derived(coming.filter((p) => !p.listed).length);

	const fail = (e: Error) => void (error = e.message);
	const loaded = listRecipes().then((r) => void (recipes = r), fail);

	// Drop an answer for a week that is no longer on screen.
	$effect(() => {
		const from = monday;
		Promise.all([getPlan(from, sunday), loaded])
			.then(([p]) => from === monday && (plan = p))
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
</script>

{#snippet arrow(label: string, n: number, icon: typeof Plus)}
	<button
		class="grid size-11 place-items-center rounded-full border bg-card transition hover:border-steel active:scale-92"
		aria-label={label}
		disabled={busy}
		onclick={() => go(n)}
	>
		<MovingIcon {icon} size={20} />
	</button>
{/snippet}

{#snippet shop()}
	{#if unlisted}
		<Button
			class="w-full"
			disabled={busy}
			onclick={() => run(() => shopDays(monday > now ? monday : now, sunday))}
		>
			<MovingIcon icon={ShoppingCart} />
			{unlisted === 1
				? t('Add the week to the list (1 dish)')
				: t('Add the week to the list ({n} dishes)', { n: unlisted })}
		</Button>
	{:else if coming.length}
		<Button variant="outline" class="w-full bg-card" href={resolve('/shopping')}>
			<MovingIcon icon={Check} />
			{t('All on the list. Open it')}
		</Button>
	{/if}
{/snippet}

<svelte:head><title>{t('Week plan')}</title></svelte:head>

<main class="mx-auto max-w-[82rem] px-4 pb-6 md:px-6">
	<header class="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 pt-5 pb-4 md:pt-6">
		<h1 class="text-4xl lg:text-5xl">{t('Week')}</h1>
		<div class="flex items-center gap-2 md:mr-auto">
			{@render arrow(t('Week before'), -7, ChevronLeft)}
			<p class="grid min-w-27 justify-items-center text-sm md:min-w-40 md:text-base">
				{#key monday}
					<span class="col-start-1 row-start-1 whitespace-nowrap" in:roll out:roll>
						{dayMonth(monday)} – {dayMonth(sunday)}
					</span>
				{/key}
			</p>
			{@render arrow(t('Week after'), 7, ChevronRight)}
		</div>
		<div class="hidden md:block">{@render shop()}</div>
	</header>

	{#if error}<p class="mb-4 text-lingon" role="alert">{error}</p>{/if}

	<ol class="grid gap-2 lg:grid-cols-7">
		{#each days as day, n (day)}
			<li class="flex gap-2 rounded-lg bg-muted p-2 lg:min-h-[calc(100dvh-11.5rem)] lg:flex-col">
				<h2
					class={[
						'w-15 shrink-0 rounded-md py-2 text-center lg:w-full',
						day === now && 'bg-saffron'
					]}
				>
					<span class="block text-2xl lg:hidden" aria-hidden="true">{weekday(day, 'short')}</span>
					<span class="text-xl max-lg:sr-only">{weekday(day)}</span>
					<span class="block font-sans text-sm font-normal">
						{day === now ? t('today') : dayMonth(day)}
					</span>
				</h2>
				<ul class="flex min-w-0 flex-1 flex-col gap-2">
					{#each (plan ?? []).filter((p) => p.day === day) as p (p.recipe_id)}
						<li
							class={[day < now && 'saturate-40']}
							animate:shift
							in:pop={{ delay: inTurn(n) }}
							out:pop
						>
							<DayDish
								dish={p}
								recipe={recipes.find((r) => r.id === p.recipe_id)}
								disabled={busy}
								onremove={(id: number) => run(() => unplan(id))}
							/>
						</li>
					{/each}
					<li>
						<!-- All of it is the select: the phone's own picker has big rows. -->
						<label
							class="relative flex min-h-13 items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-steel/40 text-steel transition hover:border-steel hover:text-foreground has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring lg:min-h-24"
						>
							<MovingIcon icon={Plus} size={16} />
							{t('Add dish')}
							<select
								name="dish"
								class="absolute inset-0 w-full opacity-0"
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
						</label>
					</li>
				</ul>
			</li>
		{/each}
	</ol>

	{#if coming.length}
		<div class="sticky bottom-16 -mx-4 bg-background px-4 py-3 md:hidden">{@render shop()}</div>
	{/if}
</main>
