<script lang="ts">
	import Check from '@jis3r/icons/icons/check';
	import Plus from '@jis3r/icons/icons/plus';
	import { flip } from 'svelte/animate';
	import { Button, clearTicked, getShopping, shopText, t, tickItem, type ShoppingItem } from '#lib';

	let list = $state<ShoppingItem[] | null>(null);
	let error = $state('');
	let text = $state('');
	let busy = $state(false);
	const ticked = $derived((list ?? []).filter((i) => i.ticked));
	const sorted = $derived([...(list ?? []).filter((i) => !i.ticked), ...ticked]);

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
		i.ticked = !i.ticked;
		unsent.set(i.id, i.ticked);
		flush().then(() => (error = ''), failed);
	}

	async function add(e: SubmitEvent) {
		e.preventDefault();
		if (!text.trim() || busy) return;
		busy = true;
		if (await run(() => shopText(text))) text = '';
		busy = false;
	}
</script>

<svelte:head><title>{t('Shopping list')}</title></svelte:head>
<svelte:window ononline={refresh} />
<svelte:document onvisibilitychange={() => document.visibilityState === 'visible' && refresh()} />

<main class="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-2xl flex-col px-4">
	<header class="pt-8 pb-3">
		<h1 class="text-4xl leading-none">{t('Shopping')}</h1>
		{#if list?.length}
			<p class="mt-2 text-sm text-moss tabular-nums">
				{list.length - ticked.length
					? t('{n} left to buy', { n: list.length - ticked.length })
					: t('Everything is in the basket')}
			</p>
		{/if}
	</header>

	{#if !list}
		{#if !error}<p class="text-moss">{t('Loading…')}</p>{/if}
	{:else if !list.length}
		<p class="text-lg">{t('Nothing to buy.')}</p>
		<p class="text-moss">{t("Type it below, or add a recipe's ingredients from its page.")}</p>
	{/if}

	<ul class="divide-y">
		{#each sorted as i (i.id)}
			<li animate:flip={{ duration: 260 }}>
				<!-- The whole row is the tick box. -->
				<label
					class="flex min-h-14 cursor-pointer items-center gap-3.5 py-2 text-lg select-none has-focus-visible:bg-card"
				>
					<input type="checkbox" class="sr-only" checked={i.ticked} onchange={() => toggle(i)} />
					<span
						aria-hidden="true"
						class={[
							'grid size-7 shrink-0 place-items-center rounded-full border-2 transition-colors',
							i.ticked ? 'border-chanterelle bg-chanterelle' : 'border-moss/50 bg-card'
						]}
					>
						{#if i.ticked}<Check size={16} strokeWidth={3} />{/if}
					</span>
					<span class={['flex-1 leading-snug', i.ticked && 'text-moss line-through']}>
						{i.name}
					</span>
					<span class={['text-right text-base', i.ticked && 'text-moss']}>
						{i.amount.replace(/\bsome$/, t('some'))}
					</span>
				</label>
			</li>
		{/each}
	</ul>

	<div class="sticky bottom-16 mt-auto bg-background/90 py-3 backdrop-blur">
		{#if error}<p class="mb-2 text-sm text-lingon" role="status">{error}</p>{/if}
		{#if ticked.length}
			<Button
				variant="outline"
				class="mb-2 h-11 w-full rounded-xl text-base"
				onclick={() => run(clearTicked)}
			>
				{t('Clear ticked ({n})', { n: ticked.length })}
			</Button>
		{/if}
		<form class="flex gap-2" onsubmit={add}>
			<input
				class="h-12 min-w-0 flex-1 rounded-xl border bg-card px-4 text-lg"
				aria-label={t('Add to the list')}
				placeholder="2 sibulat"
				maxlength="300"
				autocomplete="off"
				enterkeyhint="done"
				bind:value={text}
			/>
			<Button type="submit" class="size-12 rounded-xl" aria-label={t('Add')} disabled={busy}>
				<span aria-hidden="true"><Plus size={22} /></span>
			</Button>
		</form>
	</div>
</main>
