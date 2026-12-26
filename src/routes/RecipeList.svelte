<script lang="ts">
	import Plus from '@jis3r/icons/icons/plus';
	import UserRound from '@jis3r/icons/icons/user-round';
	import { tick, untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import {
		activeCount,
		BestOfEach,
		Button,
		Categories,
		Empty,
		FilterBar,
		FilterPanel,
		inTurn,
		listCategories,
		listFlags,
		listRecipes,
		listTags,
		MovingIcon,
		Pick,
		pop,
		readFilters,
		RecipeCard,
		roll,
		seen,
		shift,
		sortRecipes,
		SortPick,
		t,
		writeFilters,
		type Filters,
		type Sort
	} from '#lib';

	/** Logged out: public recipes to read, with nothing to add and nobody's own stars. */
	let { guest = false }: { guest?: boolean } = $props();
	const filters = $derived(readFilters(page.url.searchParams));
	const everyone = $derived(guest || filters.rated !== 'mine');
	const grouped = $derived(filters.best && !filters.category);
	const filtered = $derived(!!filters.q || !!filters.category || activeCount(filters) > 0);
	let list = $state.raw(untrack(() => (seen.query === writeFilters(filters) ? seen.list : null)));
	const sorted = $derived(list && sortRecipes(list, filters.sort, everyone));
	let error = $state('');
	let tags = $state.raw<string[]>([]);
	let flags = $state.raw<string[]>([]);
	let categories = $state.raw(seen.categories);
	let open = $state(false);
	/** The first labels come in one after the other; the ones a filter brings back, at once. */
	let settled = $state(false);
	const fail = (e: Error) => void (error = e.message);
	listTags().then((all) => (tags = all), fail);
	listFlags().then((all) => (flags = all), fail);
	listCategories().then((all) => (categories = all), fail);

	const heading = $derived(
		!list ? t('Recipes') : list.length === 1 ? t('1 recipe') : t('{n} recipes', { n: list.length })
	);

	// Keep showing the last list while the next one loads; drop answers that came too late.
	$effect(() => {
		const query = writeFilters(filters);
		let stale = false;
		listRecipes(query)
			.then(async (r) => {
				if (stale) return;
				list = r;
				error = '';
				await tick();
				settled = true;
			})
			.catch(fail);
		return () => (stale = true);
	});

	function filter(f: Filters) {
		const query = writeFilters(f);
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- same page, new query
		void goto(`${resolve('/')}${query && '?' + query}`, { replace: true, reset: false });
	}
</script>

<main class="mx-auto max-w-[82rem] px-4 pb-10 md:px-6">
	<!-- On a phone only the search stays in sight; on a bigger screen the heading is in its row. -->
	<div
		class="contents md:sticky {guest
			? 'md:top-0'
			: 'md:top-16'} md:z-10 md:-mx-6 md:flex md:items-center md:justify-between md:gap-6 md:bg-background md:px-6 md:pt-5 md:pb-3"
	>
		<header class="flex items-center justify-between gap-3 pt-5 pb-2 md:p-0">
			<svelte:element
				this={guest ? 'h2' : 'h1'}
				class="grid text-4xl lg:text-5xl"
				aria-live="polite"
			>
				{#key heading}
					<span class="col-start-1 row-start-1 whitespace-nowrap" in:roll out:roll>{heading}</span>
				{/key}
			</svelte:element>
			<div class={['flex gap-2 md:hidden', guest && 'hidden']}>
				<Button href={resolve('/recipes/new')} class="size-11 px-0" aria-label={t('Add recipe')}>
					<MovingIcon icon={Plus} size={20} />
				</Button>
				<Button
					href={resolve('/account')}
					variant="outline"
					class="size-11 bg-card px-0"
					aria-label={t('Account and sharing')}
				>
					<MovingIcon icon={UserRound} size={20} />
				</Button>
			</div>
		</header>
		<div class="sticky top-0 z-10 -mx-4 bg-background px-4 py-2 md:static md:m-0 md:p-0">
			<FilterBar {filters} bind:open onchange={filter} />
		</div>
	</div>

	{#if open}<FilterPanel {filters} {tags} {flags} {guest} onchange={filter} />{/if}
	<div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-2">
		{#if categories.length}
			<Pick
				label={t('Show')}
				options={[
					[false, t('All recipes')],
					[true, t('Best of each')]
				]}
				value={filters.best}
				onpick={(best: boolean) => filter({ ...filters, best })}
			/>
		{/if}
		{#if !grouped}
			<SortPick
				value={filters.sort}
				{guest}
				onpick={(sort: Sort) => filter({ ...filters, sort })}
			/>
		{/if}
	</div>
	{#if categories.length}
		<Categories
			{categories}
			value={filters.category}
			onchange={(category: string) => filter({ ...filters, category })}
		/>
	{/if}

	{#if error}<p class="my-6 text-lingon" role="alert">{error}</p>{/if}
	{#if list?.length === 0}
		{#if filtered}
			<Empty
				title={t('Nothing matches these filters.')}
				text={t('Loosen a filter, or clear them all.')}
			>
				<Button variant="outline" onclick={() => filter(readFilters(new URLSearchParams()))}>
					{t('Clear filters')}
				</Button>
			</Empty>
		{:else if !guest}
			<Empty
				title={t('No recipes yet.')}
				text={t('Write one down, or import it from a link. Each gets its own label.')}
			>
				<Button href={resolve('/recipes/new')}>
					<MovingIcon icon={Plus} />{t('Add recipe')}
				</Button>
			</Empty>
		{/if}
	{/if}

	{#if grouped && sorted?.length}
		<BestOfEach
			list={sorted}
			{everyone}
			onpick={(category: string) => filter({ ...filters, category })}
		/>
	{:else}
		<ul
			class="mt-2 grid gap-3 min-[22rem]:grid-cols-2 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5"
		>
			{#each sorted ?? [] as r, n (r.id)}
				<li animate:shift in:pop={{ delay: settled ? 0 : inTurn(n) }} out:pop>
					<RecipeCard recipe={r} {everyone} />
				</li>
			{/each}
			{#if !list && !error}
				<li class="sr-only" role="status">{t('Loading…')}</li>
				{#each { length: 8 }, n (n)}<li class="aspect-4/5 blank"></li>{/each}
			{/if}
		</ul>
	{/if}
</main>
