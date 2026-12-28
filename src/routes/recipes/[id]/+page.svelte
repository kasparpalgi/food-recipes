<script lang="ts">
	import Pencil from '@jis3r/icons/icons/pencil';
	import { innerHeight } from 'svelte/reactivity/window';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import {
		auth,
		Back,
		Button,
		getRecipe,
		idOf,
		Ingredients,
		inkOf,
		lang,
		LangPick,
		Linked,
		MovingIcon,
		NAME,
		picturesOf,
		RecipeHead,
		seen,
		Steps,
		t,
		translated,
		translateRecipe,
		type Recipe,
		type Translation,
		Videos,
		youtubeId
	} from '#lib';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
	const id = $derived(idOf(params.id));
	let recipe = $state.raw<Recipe | null>(null);
	let error = $state('');
	/** In the app's language; undefined while the AI writes it. */
	let translation = $state.raw<Translation | undefined>(undefined);
	let translateError = $state('');
	let original = $state(false);
	const r = $derived(recipe && translation && !original ? translated(recipe, translation) : recipe);
	/** The label can open at once with what the list knew; the rest follows. */
	const head = $derived(r ?? seen.list?.find((x) => x.id === id) ?? null);

	$effect(() => {
		const now = id;
		const into = lang.now; // another language: the recipe in it
		let stale = false;
		recipe = null;
		translation = undefined;
		error = translateError = '';
		original = false;
		getRecipe(now).then(
			(x) => {
				if (stale) return;
				recipe = x;
				// The AI translates only for who is logged in; a guest sees what is kept.
				if ('translation' in x || x.guest) translation = x.translation ?? null;
				// Into both languages, so that it is there for everyone who opens it next.
				for (const to of x.untranslated ?? [])
					translateRecipe(now, to).then(
						(made) => !stale && to === into && (translation = made),
						(e: Error) => !stale && to === into && (translateError = e.message)
					);
			},
			// Not public: who is logged out logs in first.
			(e: Error) => !stale && (auth.user ? (error = e.message) : void goto(resolve('/login')))
		);
		return () => (stale = true);
	});

	/** How high the ingredients are. They stay in sight beside the steps if all of them fit. */
	let tall = $state(0);
	/** All its own pictures but the first, which is on the label. */
	const pictures = $derived(r ? picturesOf(r, null).slice(1) : []);
	/** The YouTube ones are videos at the bottom. */
	const links = $derived(r ? r.links.filter((l) => !youtubeId(l.url)) : []);
</script>

<svelte:head><title>{head ? `${head.title} · ${NAME}` : t('Recipes')}</title></svelte:head>

<main class="mx-auto max-w-[70rem] px-4 pb-14 md:px-6">
	<div class="flex min-h-11 items-center justify-between py-2 md:pt-4">
		<Back href={resolve('/')}>{t('All recipes')}</Back>
		{#if r && r.added_by === null && !r.guest}
			<Button
				variant="outline"
				class="bg-card"
				href={resolve('/recipes/[id]/edit', { id: String(r.id) })}
			>
				<MovingIcon icon={Pencil} size={16} />
				{t('Edit')}
			</Button>
		{:else if !auth.user}
			<LangPick />
		{/if}
	</div>

	{#if error}<p class="my-6 text-lingon" role="alert">{error}</p>{/if}
	{#if head}<RecipeHead recipe={head} />{:else if !error}<div class="blank h-96"></div>{/if}
	{#if recipe && !error}
		<p class="mt-3 text-base text-steel" aria-live="polite">
			{#if translateError}
				{translateError}
			{:else if translation === undefined}
				{t('Translating…')}
			{:else if translation}
				{original ? t('The original.') : t('Translated by AI.')}
				<button
					type="button"
					class="ml-1 min-h-10 font-semibold text-foreground underline underline-offset-4"
					onclick={() => (original = !original)}
				>
					{original ? t('Show the translation') : t('Show the original')}
				</button>
			{/if}
		</p>
	{/if}

	<div
		class="mt-6 grid items-start gap-x-12 gap-y-9 text-lg md:mt-10 md:grid-cols-[minmax(17rem,22rem)_1fr]"
		data-ink={inkOf(id)}
	>
		{#if r}
			{#if r.description}
				<p class="max-w-[65ch] text-xl leading-relaxed wrap-anywhere whitespace-pre-line md:col-span-2">
					<Linked text={r.description} />
				</p>
			{/if}
			{#if r.ingredients.length}
				<div
					class={[tall < (innerHeight.current ?? 0) - 100 && 'md:sticky md:top-22']}
					bind:clientHeight={tall}
				>
					{#key id}<Ingredients recipe={r} />{/key}
				</div>
			{/if}
			<div class={['grid gap-9', !r.ingredients.length && 'md:col-span-2']}>
				{#if r.steps}<Steps recipe={r} />{/if}
				{#if r.notes}
					<section class="max-w-[72ch] rounded-lg bg-tint p-5 md:p-6">
						<h2 class="text-2xl">{t('Notes')}</h2>
						<p class="mt-2 leading-relaxed wrap-anywhere whitespace-pre-line"><Linked text={r.notes} /></p>
					</section>
				{/if}
				{#if pictures.length}
					<div class="grid grid-cols-2 gap-3">
						{#each pictures as src, n (n)}
							<img class="aspect-square w-full rounded-lg object-cover" {src} alt="" loading="lazy" />
						{/each}
					</div>
				{/if}
				{#if links.length}
					<section>
						<h2 class="text-2xl">{t('Links')}</h2>
						<ul class="mt-3 space-y-3 text-base">
							{#each links as l, n (n)}
								<li>
									<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external link -->
									<a class="break-all underline underline-offset-4" href={l.url} target="_blank" rel="noreferrer">{l.url}</a>
									{#if l.comment}<p class="text-steel"><Linked text={l.comment} /></p>{/if}
								</li>
							{/each}
						</ul>
					</section>
				{/if}
			</div>
		{:else if !error}
			<div class="blank h-96"></div>
			<div class="grid gap-4">
				{#each { length: 5 }, n (n)}<div class="blank h-14"></div>{/each}
			</div>
		{/if}
	</div>
	{#if r}<Videos links={r.links} />{/if}
</main>
