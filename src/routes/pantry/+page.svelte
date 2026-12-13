<script lang="ts">
	import Plus from '@jis3r/icons/icons/plus';
	import {
		Button,
		changeFood,
		dropFood,
		getPantry,
		isSoon,
		PantryRow,
		stockFood,
		t,
		today,
		type PantryItem
	} from '#lib';

	const now = today();
	let list = $state<PantryItem[] | null>(null);
	let error = $state('');
	let busy = $state(false);
	/** Part of each row's key: a refused change draws the rows anew, as they were. */
	let refused = $state(0);
	let text = $state('');
	let expires = $state('');
	let always = $state(false);

	const groups = $derived([
		{ title: t('Use soon'), items: (list ?? []).filter((i) => isSoon(i, now)) },
		{ title: t('At home'), items: (list ?? []).filter((i) => !isSoon(i, now) && !i.always) },
		{ title: t('Always have'), items: (list ?? []).filter((i) => !isSoon(i, now) && i.always) }
	]);

	async function run(call: Promise<PantryItem[]>) {
		busy = true;
		error = '';
		try {
			list = await call;
		} catch (e) {
			error = (e as Error).message;
			refused++;
		}
		busy = false;
		return !error;
	}
	void run(getPantry());

	async function add(e: SubmitEvent) {
		e.preventDefault();
		if (!(await run(stockFood(text, { always, expires: expires || null })))) return;
		text = expires = '';
		always = false;
	}
</script>

<svelte:head><title>{t('Pantry')}</title></svelte:head>

<main class="mx-auto max-w-2xl px-4 pb-10">
	<header class="pt-8 pb-4">
		<h1 class="text-4xl leading-none">{t('Pantry')}</h1>
		<p class="mt-2 text-sm text-moss">
			{t("What you always have stays off the shopping list when you add a recipe's ingredients.")}
		</p>
	</header>

	<form class="rounded-2xl border bg-card p-4" onsubmit={add}>
		<div class="flex gap-2">
			<input
				class="h-12 min-w-0 flex-1 rounded-xl border bg-background px-4 text-lg"
				aria-label={t('What do you have?')}
				placeholder="500 ml koort"
				maxlength="300"
				autocomplete="off"
				required
				bind:value={text}
			/>
			<Button type="submit" class="size-12 rounded-xl" aria-label={t('Add')} disabled={busy}>
				<span aria-hidden="true"><Plus size={22} /></span>
			</Button>
		</div>
		<div class="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
			<label class="flex items-center gap-2">
				{t('Best before')}
				<input type="date" class="h-10 rounded-lg border bg-background px-3" bind:value={expires} />
			</label>
			<label class="flex min-h-10 items-center gap-2">
				<input type="checkbox" class="size-5 accent-primary" bind:checked={always} />
				{t('Always have')}
			</label>
		</div>
	</form>
	{#if error}<p class="mt-3 text-lingon" role="alert">{error}</p>{/if}

	{#if list && !list.length}
		<p class="mt-6 text-lg">{t('Nothing here yet.')}</p>
		<p class="text-moss">{t('Add what is in your fridge and cupboards.')}</p>
	{/if}
	{#each groups as { title, items } (title)}
		{#if items.length}
			<section class="mt-8">
				<h2 class="text-2xl">{title}</h2>
				<ul class="mt-1 divide-y">
					{#each items as item (`${item.id} ${refused}`)}
						<PantryRow
							{item}
							today={now}
							disabled={busy}
							onchange={(next: PantryItem) => void run(changeFood(next.id, next))}
							ondrop={() => void run(dropFood(item.id))}
						/>
					{/each}
				</ul>
			</section>
		{/if}
	{/each}
</main>
