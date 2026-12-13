<script lang="ts">
	import Sparkles from '@jis3r/icons/icons/sparkles';
	import {
		Button,
		foodName,
		getPantry,
		getTaste,
		isSoon,
		lang,
		MovingIcon,
		pop,
		saveTaste,
		suggest,
		Suggestion,
		t,
		today,
		type PantryItem,
		type Suggestions
	} from '#lib';

	let pantry = $state.raw<PantryItem[]>([]);
	/** The pantry foods to use up: at first, the ones that expire soon. */
	let use = $state<number[]>([]);
	let taste = $state('');
	let tasteSaved = $state(false);
	let note = $state('');
	let web = $state(false);
	/** Whether the answer shown looked online too. */
	let searched = $state(false);
	let busy = $state(false);
	let error = $state('');
	let found = $state.raw<Suggestions | null>(null);

	const fail = (e: Error) => void (error = e.message);
	getPantry().then((list) => {
		pantry = list;
		use = list.filter((i) => isSoon(i, today())).map((i) => i.id);
	}, fail);
	getTaste().then((r) => (taste = r.taste), fail);

	const toggle = (id: number) =>
		(use = use.includes(id) ? use.filter((u) => u !== id) : [...use, id]);

	async function keepTaste() {
		tasteSaved = false;
		await saveTaste(taste).then(() => (tasteSaved = true), fail);
	}

	async function ask(e: SubmitEvent) {
		e.preventDefault();
		busy = true;
		error = '';
		try {
			found = await suggest(note, use, web);
			searched = web;
		} catch (e) {
			fail(e as Error);
		}
		busy = false;
	}
</script>

<svelte:head><title>{t('What to cook?')}</title></svelte:head>

<main class="mx-auto max-w-[64rem] px-4 pb-10 md:px-6">
	<header class="pt-5 pb-4 md:pt-6">
		<h1 class="text-4xl lg:text-5xl">{t('What to cook?')}</h1>
		<p class="mt-2 max-w-[70ch] text-pretty text-moss">
			{t(
				'The AI picks from your recipes what uses up the pantry, and can look for new ones online.'
			)}
		</p>
	</header>

	<form class="panel grid gap-5" onsubmit={ask}>
		{#if pantry.length}
			<fieldset>
				<legend class="text-sm text-moss">{t('Use up')}</legend>
				<div class="mt-2 flex flex-wrap gap-2">
					{#each pantry as item (item.id)}
						<button
							type="button"
							class={[
								'min-h-10 rounded-full border px-3.5 transition-colors',
								use.includes(item.id)
									? 'border-spruce bg-chanterelle font-semibold'
									: 'bg-card hover:border-moss'
							]}
							aria-pressed={use.includes(item.id)}
							onclick={() => toggle(item.id)}
						>
							{foodName(lang.now, item)}
						</button>
					{/each}
				</div>
			</fieldset>
		{/if}
		<label class="caption">
			{t('This time')}
			<input
				class="input"
				maxlength="500"
				placeholder={t('e.g. light, under 30 minutes')}
				bind:value={note}
			/>
		</label>
		<label class="caption">
			{t('My taste, sent with every suggestion')}
			<textarea class="input min-h-28" maxlength="2000" bind:value={taste} onchange={keepTaste}
			></textarea>
			<span class="empty:hidden" role="status">
				{#if tasteSaved}{t('Saved.')}{/if}
			</span>
		</label>
		<div class="flex flex-wrap items-center justify-between gap-4">
			<label class="flex min-h-11 items-center gap-2">
				<input type="checkbox" class="size-5" bind:checked={web} />
				{t('Search the web too')}
			</label>
			<Button type="submit" class="max-md:w-full" disabled={busy}>
				<MovingIcon icon={Sparkles} animate={busy} />
				{busy ? (web ? t('Searching the web…') : t('Thinking…')) : t('Suggest')}
			</Button>
		</div>
	</form>
	{#if error}<p class="mt-3 text-lingon" role="alert">{error}</p>{/if}

	{#if found && !busy}
		<div class="mt-5 grid items-start gap-4 md:grid-cols-2" in:pop>
			<section class="panel">
				<h2 class="text-2xl">{t('From your recipes')}</h2>
				<div class="divide-y divide-foreground/15">
					{#each found.mine as dish (dish.id)}<Suggestion {dish} />{/each}
				</div>
				{#if !found.mine.length}<p class="mt-2 text-moss">{t('None of your recipes fit.')}</p>{/if}
			</section>
			{#if searched}
				<section class="panel">
					<h2 class="text-2xl">{t('From the web')}</h2>
					<div class="divide-y divide-foreground/15">
						{#each found.web as dish (dish.url)}<Suggestion {dish} />{/each}
					</div>
					{#if !found.web.length}<p class="mt-2 text-moss">
							{t('Found no recipe that fits.')}
						</p>{/if}
				</section>
			{/if}
		</div>
	{/if}
</main>
