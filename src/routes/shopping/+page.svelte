<script lang="ts">
	import Archive from '@jis3r/icons/icons/archive';
	import Check from '@jis3r/icons/icons/check';
	import CircleCheckBig from '@jis3r/icons/icons/circle-check-big';
	import Plus from '@jis3r/icons/icons/plus';
	import Trash from '@jis3r/icons/icons/trash-2';
	import { resolve } from '$app/paths';
	import {
		arrive,
		Button,
		clearTicked,
		costOf,
		deleteItem,
		Empty,
		euros,
		getPrices,
		priceFor,
		getShopping,
		leave,
		MovingIcon,
		pop,
		roll,
		shift,
		ShoppingRow,
		shopText,
		stockTicked,
		t,
		tickItem,
		type Prices,
		type ShoppingItem
	} from '#lib';

	let list = $state<ShoppingItem[] | null>(null);
	let error = $state('');
	let text = $state('');
	let busy = $state(false);
	/** How many went to the pantry last. */
	let stocked = $state(0);
	let prices = $state.raw<Prices>(new Map());
	// Without them the list still works, only with no shops and prices.
	getPrices().then(
		(p) => (prices = p),
		() => {}
	);
	const ticked = $derived((list ?? []).filter((i) => i.ticked));
	const left = $derived((list ?? []).filter((i) => !i.ticked));
	const total = $derived(
		left.reduce((sum, i) => sum + (costOf(i.amount, priceFor(prices, i.key)) ?? 0), 0)
	);

	// Ticks show at once and are sent one by one. Shops have bad signal: what did not get
	// through waits here and is tried again every few seconds.
	// eslint-disable-next-line svelte/prefer-svelte-reactivity -- never shown
	const unsent = new Map<number, boolean>();
	let sending: Promise<void> | null = null;

	async function sendTicks() {
		while (unsent.size) {
			const [[id, on]] = unsent;
			try {
				await tickItem(id, on);
			} catch (e) {
				// 404: the line is gone, cleared on another phone.
				if ((e as { status?: number }).status !== 404) throw e;
			}
			if (unsent.get(id) === on) unsent.delete(id);
		}
	}
	const flush = () => (sending ??= sendTicks().finally(() => (sending = null)));

	// Not stopped when leaving the page, so waiting ticks still go out from the other tabs.
	let retry: ReturnType<typeof setTimeout>;
	function failed(e: Error & { status?: number }) {
		error = e.status ? e.message : t('No connection. Keep the app open: your ticks will be sent.');
		clearTimeout(retry);
		if (!e.status) retry = setTimeout(() => void refresh(), 4000);
	}

	/** Sends waiting ticks first, so the list that comes back has them. */
	async function run(call: () => Promise<ShoppingItem[]>) {
		try {
			if (unsent.size) await flush();
			const fresh = await call();
			// A tick made meanwhile wins over the answer.
			list = fresh.map((i) => ({ ...i, ticked: unsent.get(i.id) ?? i.ticked }));
			error = '';
			return true;
		} catch (e) {
			failed(e as Error & { status?: number });
			return false;
		}
	}

	const refresh = () => run(getShopping);
	void refresh();

	function toggle(i: ShoppingItem) {
		stocked = 0;
		i.ticked = !i.ticked;
		unsent.set(i.id, i.ticked);
		flush().then(() => (error = ''), failed);
	}

	function remove(i: ShoppingItem) {
		stocked = 0;
		unsent.delete(i.id);
		void run(() => deleteItem(i.id));
	}

	async function add(e: SubmitEvent) {
		e.preventDefault();
		if (!text.trim() || busy) return;
		busy = true;
		stocked = 0;
		if (await run(() => shopText(text))) text = '';
		busy = false;
	}

	async function toPantry() {
		const n = ticked.length;
		if (await run(stockTicked)) stocked = n;
	}
</script>

<svelte:head><title>{t('Shopping list')}</title></svelte:head>
<svelte:window ononline={refresh} />
<svelte:document onvisibilitychange={() => document.visibilityState === 'visible' && refresh()} />

{#snippet rows(items: ShoppingItem[])}
	<ul class="divide-y">
		{#each items as i (i.id)}
			<li animate:shift in:arrive={{ key: i.id }} out:leave={{ key: i.id }}>
				<ShoppingRow
					item={i}
					price={priceFor(prices, i.key)}
					onchange={() => toggle(i)}
					ondelete={() => remove(i)}
				/>
			</li>
		{/each}
	</ul>
{/snippet}

<main class="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-[70rem] flex-col px-4 md:px-6">
	<header class="pt-5 pb-4 md:pt-6">
		<h1 class="text-4xl lg:text-5xl">{t('Shopping')}</h1>
		{#if list?.length}
			<p class="mt-2 grid text-steel" role="status">
				{#key left.length}
					<span class="col-start-1 row-start-1" in:roll out:roll>
						{t('{n} left to buy', { n: left.length })}{#if total}. {t('About {sum}', {
								sum: euros(total)
							})}{/if}
					</span>
				{/key}
			</p>
			<div class="mt-2 h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
				<div
					class="h-full rounded-full bg-saffron transition-transform duration-350 ease-out"
					style:transform="translateX({(ticked.length / list.length) * 100 - 100}%)"
				></div>
			</div>
		{/if}
	</header>

	{#if !list}
		{#if !error}<div class="h-72 max-w-[40rem] blank"></div>{/if}
	{:else if !list.length}
		<Empty
			title={t('Nothing to buy.')}
			text={t("Type it below, or add a recipe's ingredients from its page.")}
			drawing="salat"
		/>
	{:else}
		<div class="grid items-start gap-4 md:grid-cols-[1.4fr_1fr]">
			{#if left.length}
				<div class="panel py-1.5! md:py-2.5!">{@render rows(left)}</div>
			{:else}
				<p
					class="label flex items-center gap-4 p-6 font-display text-2xl leading-tight"
					data-ink="orange"
					in:pop
				>
					<span class="label-field"></span>
					<span class="relative"><MovingIcon icon={CircleCheckBig} size={44} animate /></span>
					<span class="relative">{t('Everything is in the basket')}</span>
				</p>
			{/if}
			{#if ticked.length}
				<section class="rounded-lg bg-muted px-5 pt-3 pb-1.5 md:px-6" in:pop out:pop>
					<div class="flex items-center justify-between gap-3">
						<h2 class="text-xl">{t('In the basket')}</h2>
						<Button variant="ghost" class="-mr-3 px-3" onclick={() => run(clearTicked)}>
							<MovingIcon icon={Trash} />
							{t('Clear ({n})', { n: ticked.length })}
						</Button>
					</div>
					{@render rows(ticked)}
					<Button class="mt-1 mb-3.5 w-full" onclick={toPantry}>
						<MovingIcon icon={Archive} />
						{t('Put in the pantry ({n})', { n: ticked.length })}
					</Button>
				</section>
			{/if}
		</div>
	{/if}

	<div class="sticky bottom-16 -mx-4 mt-auto bg-background px-4 py-3 md:bottom-0 md:mx-0 md:px-0">
		{#if error}<p class="mb-2 text-sm text-lingon" role="status">{error}</p>{/if}
		{#if stocked}
			<p class="mb-2 flex items-center gap-2" role="status" in:pop>
				<span class="grid size-6 place-items-center rounded-full bg-saffron">
					<MovingIcon icon={Check} size={14} strokeWidth={3} animate />
				</span>
				{t('Put in the pantry: {n}.', { n: stocked })}
				<a href={resolve('/pantry')} class="underline underline-offset-4">{t('Open the pantry')}</a>
			</p>
		{/if}
		<form class="flex gap-2" onsubmit={add}>
			<input
				class="input h-12 text-lg"
				name="item"
				aria-label={t('Add to the list')}
				placeholder="2 sibulat"
				maxlength="300"
				autocomplete="off"
				enterkeyhint="done"
				bind:value={text}
			/>
			<Button type="submit" class="size-12 px-0" aria-label={t('Add')} disabled={busy}>
				<MovingIcon icon={Plus} size={22} />
			</Button>
		</form>
	</div>
</main>
