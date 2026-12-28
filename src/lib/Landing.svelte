<!-- The top of the front page for someone not logged in: one 5-star recipe of the day, what this
     is, and the way in. Every public recipe is listed below it (routes/+page.svelte). -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { api } from './api';
	import logo from './assets/favicon.svg';
	import { NAME, SLOGAN } from './brand';
	import Button from './Button.svelte';
	import { t } from './lang.svelte';
	import LangPick from './LangPick.svelte';
	import RecipeCard from './RecipeCard.svelte';
	import type { ListedRecipe } from './recipes';

	let pick = $state<ListedRecipe | null | undefined>();
	// Again in another language: api() sends the app's, and its title is in it.
	$effect(() => {
		api<{ recipe: ListedRecipe | null }>('/api/daily').then(
			(r) => (pick = r.recipe),
			() => (pick = null)
		);
	});
	const login = resolve('/login');
</script>

<div class="mx-auto max-w-[82rem] px-4 md:px-6">
	<header class="flex items-center justify-between gap-3 py-4">
		<p class="flex items-center gap-2.5">
			<img src={logo} alt="" class="size-10" />
			<span class="font-display text-xl">{NAME}</span>
		</p>
		<div class="flex items-center gap-2">
			<LangPick />
			<Button href={login} variant="outline" class="bg-card">{t('Log in')}</Button>
		</div>
	</header>

	<div class="grid items-center gap-8 py-4 md:grid-cols-2 md:gap-12">
		<section aria-labelledby="pick">
			<h2 id="pick" class="mb-3 text-sm tracking-widest text-muted-foreground uppercase">
				{t('Pick of the day')}
			</h2>
			{#if pick}
				<div class="max-w-sm"><RecipeCard recipe={pick} everyone /></div>
			{:else if pick === undefined}
				<div class="aspect-4/5 max-w-sm blank" role="status" aria-label={t('Loading…')}></div>
			{:else}
				<p class="text-steel">{t('No 5-star recipe yet. Yours could be the first.')}</p>
			{/if}
		</section>
		<section>
			<h1 class="text-4xl lg:text-5xl">{SLOGAN}</h1>
			<p class="mt-4 text-lg">
				{t(
					"Keep your recipes, plan the week and make the shopping list. Anyone can sign up, and every recipe that isn't private is there for everyone."
				)}
			</p>
			<Button href="{login}?signup" class="mt-6 h-12 px-6">{t('Create account')}</Button>
		</section>
	</div>
</div>
