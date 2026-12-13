<script lang="ts">
	import Clock from '@jis3r/icons/icons/clock';
	import Plus from '@jis3r/icons/icons/plus';
	import { flip } from 'svelte/animate';
	import { fade } from 'svelte/transition';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import {
		auth,
		Button,
		FilterBar,
		listRecipes,
		listTags,
		logOut,
		madeAgo,
		minutes,
		readFilters,
		Stars,
		writeFilters,
		type Filters,
		type RecipeSummary
	} from '#lib';

	const filters = $derived(readFilters(page.url.searchParams));
	const filtered = $derived(writeFilters(filters) !== '');
	let list = $state<RecipeSummary[] | null>(null);
	let error = $state('');
	let tags = $state<string[]>([]);
	void listTags().then((t) => (tags = t));

	// Keep showing the last list while the next one loads; drop answers that came too late.
	$effect(() => {
		const query = writeFilters(filters);
		let stale = false;
		listRecipes(query)
			.then((r) => !stale && ((list = r), (error = '')))
			.catch((e: Error) => (error = e.message));
		return () => (stale = true);
	});

	function filter(f: Filters) {
		const query = writeFilters(f);
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- same page, new query
		void goto(`${resolve('/')}${query && '?' + query}`, { replace: true, reset: false });
	}
</script>

<main class="mx-auto max-w-2xl px-4 pb-10">
	<header class="flex items-end justify-between gap-3 pt-8 pb-2">
		<div>
			<h1 class="text-4xl leading-none sm:text-5xl">Retseptid</h1>
			{#if list}
				<p class="mt-2 text-sm text-moss">
					{list.length}
					{list.length === 1 ? 'recipe' : 'recipes'}{filtered ? ' match' : ''}
				</p>
			{/if}
		</div>
		<Button href={resolve('/recipes/new')} class="h-10 rounded-xl px-3.5">
			<span aria-hidden="true"><Plus size={18} /></span> Add recipe
		</Button>
	</header>

	<FilterBar {filters} {tags} onchange={filter} />

	{#if error}
		<p class="mt-6 text-lingon">{error}</p>
	{:else if !list}
		<p class="mt-6 text-moss">Loading your recipes…</p>
	{:else if list.length === 0}
		<p class="mt-8 text-lg">
			{filtered ? 'Nothing matches these filters.' : 'No recipes yet.'}
		</p>
		{#if filtered}
			<p class="text-moss">Loosen a filter, or clear them all.</p>
			<Button
				variant="outline"
				class="mt-4 rounded-xl"
				onclick={() => filter(readFilters(new URLSearchParams()))}
			>
				Clear filters
			</Button>
		{:else}
			<p class="text-moss">Add the first one with Add recipe.</p>
		{/if}
	{/if}

	<ul class="mt-2">
		{#each list ?? [] as r (r.id)}
			{@const total = (r.prep_min ?? 0) + (r.cook_min ?? 0)}
			<li animate:flip={{ duration: 260 }} transition:fade={{ duration: 160 }}>
				<a
					class="group -mx-3 block rounded-xl px-3 py-3.5 transition-colors hover:bg-card focus-visible:bg-card focus-visible:outline-none"
					href={resolve('/recipes/[id]', { id: String(r.id) })}
				>
					<span class="flex items-baseline justify-between gap-3">
						<span class="text-xl font-semibold tracking-tight">{r.title}</span>
						<Stars value={r.stars} size={14} />
					</span>
					<span class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-moss">
						{#if total}
							<span class="inline-flex items-center gap-1 tabular-nums">
								<span aria-hidden="true"><Clock size={14} /></span>{minutes(total)}
							</span>
						{/if}
						<span class={r.last_cooked ? '' : 'italic'}>{madeAgo(r.last_cooked)}</span>
						{#if r.tags.length}<span class="truncate">{r.tags.join(', ')}</span>{/if}
					</span>
				</a>
			</li>
		{/each}
	</ul>

	<footer class="mt-12 flex items-center gap-3 text-sm text-moss">
		{auth.user?.email}
		<button class="underline underline-offset-4 hover:text-foreground" onclick={logOut}>
			Log out
		</button>
	</footer>
</main>
