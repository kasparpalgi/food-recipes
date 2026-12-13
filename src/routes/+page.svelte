<script lang="ts">
	import { resolve } from '$app/paths';
	import { auth, listRecipes, logOut, minutes } from '#lib';

	const recipes = listRecipes();
</script>

<main class="mx-auto max-w-xl p-4">
	<header class="flex items-center justify-between gap-2">
		<h1 class="text-2xl font-semibold">Retseptid</h1>
		<a class="rounded bg-black px-4 py-2 text-white" href={resolve('/recipes/new')}>+ Add</a>
	</header>

	{#await recipes}
		<p class="mt-6 text-gray-500">Loading…</p>
	{:then list}
		{#if list.length === 0}
			<p class="mt-6 text-gray-500">No recipes yet. Add your first one.</p>
		{/if}
		<ul class="mt-4 divide-y">
			{#each list as r (r.id)}
				{@const total = (r.prep_min ?? 0) + (r.cook_min ?? 0)}
				<li>
					<a class="block py-3" href={resolve('/recipes/[id]', { id: String(r.id) })}>
						<span class="text-lg">{r.title}</span>
						<span class="mt-1 flex flex-wrap gap-1.5 text-sm text-gray-500">
							{#if total}<span>⏱ {minutes(total)}</span>{/if}
							{#each r.tags as t (t)}
								<span class="rounded bg-gray-100 px-1.5 whitespace-nowrap">{t}</span>
							{/each}
						</span>
					</a>
				</li>
			{/each}
		</ul>
	{:catch e}
		<p class="mt-6 text-red-600">{e.message}</p>
	{/await}

	<footer class="mt-8 text-sm text-gray-500">
		{auth.user?.email}
		<button class="ml-2 underline" onclick={logOut}>Log out</button>
	</footer>
</main>
