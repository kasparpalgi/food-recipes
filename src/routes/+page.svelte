<script lang="ts">
	import Clock from '@jis3r/icons/icons/clock';
	import Plus from '@jis3r/icons/icons/plus';
	import UserRound from '@jis3r/icons/icons/user-round';
	import { flip } from 'svelte/animate';
	import { fade } from 'svelte/transition';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import {
		activeCount,
		Button,
		Categories,
		FilterBar,
		imageUrl,
		listCategories,
		listRecipes,
		listTags,
		madeAgo,
		minutes,
		nameOf,
		readFilters,
		Stars,
		t,
		writeFilters,
		type Filters,
		type ListedRecipe
	} from '#lib';

	const filters = $derived(readFilters(page.url.searchParams));
	const filtered = $derived(!!filters.q || !!filters.category || activeCount(filters) > 0);
	let list = $state<ListedRecipe[] | null>(null);
	let error = $state('');
	let tags = $state<string[]>([]);
	let categories = $state<string[]>([]);
	const fail = (e: Error) => void (error = e.message);
	listTags().then((all) => (tags = all), fail);
	listCategories().then((all) => (categories = all), fail);

	// Keep showing the last list while the next one loads; drop answers that came too late.
	$effect(() => {
		const query = writeFilters(filters);
		let stale = false;
		listRecipes(query)
			.then((r) => !stale && ((list = r), (error = '')))
			.catch(fail);
		return () => (stale = true);
	});

	function filter(f: Filters) {
		const query = writeFilters(f);
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- same page, new query
		void goto(`${resolve('/')}${query && '?' + query}`, { replace: true, reset: false });
	}
</script>

<svelte:head><title>{t('Recipes')}</title></svelte:head>

<main class="mx-auto max-w-2xl px-4 pb-10">
	<header class="flex items-end justify-between gap-3 pt-8 pb-2">
		<div>
			<h1 class="text-4xl leading-none sm:text-5xl">{t('Recipes')}</h1>
			{#if list}
				<p class="mt-2 text-sm text-moss">
					{list.length === 1 ? t('1 recipe') : t('{n} recipes', { n: list.length })}
				</p>
			{/if}
		</div>
		<div class="flex gap-2">
			<Button href={resolve('/recipes/new')} class="h-10 rounded-xl px-3.5">
				<span aria-hidden="true"><Plus size={18} /></span>
				{t('Add recipe')}
			</Button>
			<Button
				href={resolve('/account')}
				variant="outline"
				class="size-10 rounded-xl"
				aria-label={t('Account and sharing')}
			>
				<span aria-hidden="true"><UserRound size={18} /></span>
			</Button>
		</div>
	</header>

	<FilterBar {filters} {tags} onchange={filter} />
	{#if categories.length}
		<Categories
			names={categories}
			value={filters.category}
			onchange={(category: string) => filter({ ...filters, category })}
		/>
	{/if}

	{#if error}
		<p class="mt-6 text-lingon">{error}</p>
	{:else if !list}
		<p class="mt-6 text-moss">{t('Loading…')}</p>
	{:else if list.length === 0}
		<p class="mt-8 text-lg">
			{filtered ? t('Nothing matches these filters.') : t('No recipes yet.')}
		</p>
		{#if filtered}
			<p class="text-moss">{t('Loosen a filter, or clear them all.')}</p>
			<Button
				variant="outline"
				class="mt-4 rounded-xl"
				onclick={() => filter(readFilters(new URLSearchParams()))}
			>
				{t('Clear filters')}
			</Button>
		{:else}
			<p class="text-moss">{t('Add the first one with the button above.')}</p>
		{/if}
	{/if}

	<ul class="mt-2">
		{#each list ?? [] as r (r.id)}
			{@const total = (r.prep_min ?? 0) + (r.cook_min ?? 0)}
			{@const picture = r.image_key ? imageUrl({ key: r.image_key }) : r.image_url}
			<li animate:flip={{ duration: 260 }} transition:fade={{ duration: 160 }}>
				<a
					class="group -mx-3 flex items-center gap-3 rounded-xl px-3 py-3.5 transition-colors hover:bg-card focus-visible:bg-card focus-visible:outline-none"
					href={resolve('/recipes/[id]', { id: String(r.id) })}
				>
					{#if picture}
						<img
							class="size-14 shrink-0 rounded-lg bg-muted object-cover"
							src={picture}
							alt=""
							loading="lazy"
						/>
					{/if}
					<span class="min-w-0 flex-1">
						<span class="flex items-baseline justify-between gap-3">
							<span class="text-xl font-semibold tracking-tight">{r.title}</span>
							<span class="flex items-center gap-1.5 text-sm text-moss tabular-nums">
								<Stars value={filters.everyone ? r.average : r.stars} size={14} />
								{#if filters.everyone && r.average}{r.average}{/if}
							</span>
						</span>
						<span class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-moss">
							{#if total}
								<span class="inline-flex items-center gap-1 tabular-nums">
									<span aria-hidden="true"><Clock size={14} /></span>{minutes(total)}
								</span>
							{/if}
							<span class={r.last_cooked ? '' : 'italic'}>{madeAgo(r.last_cooked)}</span>
							{#if r.added_by}<span>{t('From {name}', { name: nameOf(r.added_by) })}</span>{/if}
							{#if r.tags.length}<span class="truncate">
									{r.tags.map((tag) => t(tag)).join(', ')}
								</span>{/if}
						</span>
					</span>
				</a>
			</li>
		{/each}
	</ul>
</main>
