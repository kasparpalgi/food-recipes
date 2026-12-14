<script lang="ts">
	import Plus from '@jis3r/icons/icons/plus';
	import Sparkles from '@jis3r/icons/icons/sparkles';
	import { resolve } from '$app/paths';
	import {
		arrive,
		Button,
		changeFood,
		dropFood,
		Empty,
		getPantry,
		isSoon,
		leave,
		MovingIcon,
		PantryRow,
		pop,
		shift,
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
		{ title: t('Use soon'), items: (list ?? []).filter((i) => isSoon(i, now)), soon: true },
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

<main class="mx-auto max-w-[82rem] px-4 pb-10 md:px-6">
	<header class="flex flex-wrap items-end justify-between gap-4 pt-5 pb-4 md:pt-6">
		<div>
			<h1 class="text-4xl lg:text-5xl">{t('Pantry')}</h1>
			<p class="mt-2 max-w-[70ch] text-pretty text-steel">
				{t("What you always have stays off the shopping list when you add a recipe's ingredients.")}
			</p>
		</div>
		<Button href={resolve('/suggest')} variant="outline" class="bg-card">
			<MovingIcon icon={Sparkles} />{t('What to cook?')}
		</Button>
	</header>

	<form class="panel flex flex-wrap items-center gap-x-5 gap-y-3" onsubmit={add}>
		<input
			class="input h-12 text-lg md:flex-1"
			name="food"
			aria-label={t('What do you have?')}
			placeholder="500 ml koort"
			maxlength="300"
			autocomplete="off"
			required
			bind:value={text}
		/>
		<label class="flex items-center gap-2 text-sm">
			{t('Best before')}
			<input type="date" name="expires" class="input w-auto" bind:value={expires} />
		</label>
		<label class="flex min-h-11 items-center gap-2 text-sm">
			<input type="checkbox" name="always" class="size-5" bind:checked={always} />
			{t('Always have')}
		</label>
		<Button type="submit" class="h-12 max-md:w-full" disabled={busy}>
			<MovingIcon icon={Plus} />{t('Add')}
		</Button>
	</form>
	{#if error}<p class="mt-3 text-lingon" role="alert">{error}</p>{/if}

	{#if list && !list.length}
		<Empty
			title={t('Nothing here yet.')}
			text={t('Add what is in your fridge and cupboards.')}
			drawing="hoidis"
		/>
	{/if}
	<div class="mt-5 grid items-start gap-4 lg:grid-cols-3">
		{#if !list && !error}
			{#each [1, 2, 3] as n (n)}<div class="h-56 blank"></div>{/each}
		{/if}
		{#each groups as { title, items, soon } (title)}
			{#if items.length}
				<section
					class={soon ? 'label p-5 md:p-6' : 'panel'}
					data-ink={soon ? 'orange' : undefined}
					in:pop
				>
					{#if soon}<span class="label-field"></span>{/if}
					<h2 class="relative text-2xl">{title}</h2>
					<ul class="relative mt-1 divide-y divide-foreground/15">
						{#each items as item (`${item.id} ${refused}`)}
							<li animate:shift in:arrive={{ key: item.id }} out:leave={{ key: item.id }}>
								<PantryRow
									{item}
									today={now}
									disabled={busy}
									onchange={(next: PantryItem) => void run(changeFood(next.id, next))}
									ondrop={() => void run(dropFood(item.id))}
								/>
							</li>
						{/each}
					</ul>
				</section>
			{/if}
		{/each}
	</div>
</main>
