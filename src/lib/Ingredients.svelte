<!-- A recipe's ingredients, for as many as are coming or for as much as there is of one of them;
     from here to the shopping list and the week.
     Each line can go on the list by itself too. -->
<script lang="ts">
	import Check from '@jis3r/icons/icons/check';
	import ShoppingCart from '@jis3r/icons/icons/shopping-cart';
	import Amount from './Amount.svelte';
	import { factorFor, measure, scaleAmount, scaleNote } from './amounts';
	import { auth } from './auth.svelte';
	import { costOf, type Price } from './cost';
	import { t } from './lang.svelte';
	import { unfold } from './motion';
	import MovingIcon from './MovingIcon.svelte';
	import PlanAndShop from './PlanAndShop.svelte';
	import PriceForm from './PriceForm.svelte';
	import PriceTag from './PriceTag.svelte';
	import { euros, getPrices, priceFor, setPrice, type Prices } from './prices';
	import type { Ingredient, Recipe } from './recipes';
	import Servings from './Servings.svelte';
	import { shopRecipe } from './shopping';

	let { recipe: r }: { recipe: Recipe } = $props();
	let chosen = $state<number | null>(null);
	const base = $derived(r.servings ?? 0);
	/** How much I have of one line, which all the others are worked out from. */
	let have = $state<{ line: number; text: string; factor: number } | null>(null);
	const servings = $derived(have ? base * have.factor : (chosen ?? base));
	const factor = $derived(have?.factor ?? (base && servings ? servings / base : 1));
	/** For the list and the week. With no servings in the recipe: how many times to make it. */
	const portions = $derived(base ? servings : (have?.factor ?? null));

	const needs = (i: Ingredient) => `${i.amount} ${i.unit}`;
	const usable = (i: Ingredient) => measure(needs(i)) !== null;
	function onhave(line: number, typed: string) {
		const { unit } = r.ingredients[line];
		const f = factorFor(typed, needs(r.ingredients[line]), unit);
		if (f === null) return false;
		const text = typed.trim();
		have = { line, text: /\p{L}/u.test(text) || !unit ? text : `${text} ${unit}`, factor: f };
		return true;
	}

	let prices = $state.raw<Prices | null>(null);
	/** The line whose price is being changed. */
	let open = $state<number | null>(null);
	/** Lines put on the shopping list one by one, so a second tap doesn't add them twice. */
	let listed = $state<number[]>([]);
	let error = $state('');
	// Without them the recipe still works, only with no prices. Logged out there are none.
	if (auth.user)
		getPrices().then(
			(p) => (prices = p),
			() => {}
		);

	function cost({ buy }: Ingredient) {
		const one = buy && costOf(buy.amount, priceFor(prices, buy.key));
		return one === null ? null : one * factor;
	}
	const costs = $derived(r.ingredients.map(cost));
	const total = $derived(costs.reduce<number>((sum, c) => sum + (c ?? 0), 0));
	/** Lines with an amount but no cost; a pinch of salt is not one. */
	const uncounted = $derived(
		r.ingredients.filter((i, n) => i.buy && measure(i.buy.amount) && costs[n] === null).length
	);

	/** What the form starts with: the food's price, or the one it borrows. A new price is for the
	 *  kind of unit the recipe uses. */
	function priceOf({ key, amount }: { key: string; amount: string }): Price {
		const unit = measure(amount)?.[0];
		const per =
			unit === 'g' ? '1 kg' : unit === 'ml' || unit === 'sl' || unit === 'tl' ? '1 l' : '1';
		const known = priceFor(prices, key);
		return { shop: '', cents: null, ...known, key, per: known?.per || per };
	}
	async function save(price: Price) {
		prices = await setPrice(price);
		open = null;
	}
	async function shop(line: number) {
		listed = [...listed, line];
		error = '';
		try {
			await shopRecipe(r.id, portions, line);
		} catch (e) {
			listed = listed.filter((n) => n !== line);
			error = (e as Error).message;
		}
	}
</script>

<section class="rounded-lg border bg-card p-5 md:p-6">
	<h2 class="text-2xl">{t('Ingredients')}</h2>
	{#if base}
		<Servings
			value={servings}
			onpick={(n: number) => {
				chosen = n;
				have = null;
			}}
		/>
	{/if}
	{#if have}
		<p class="mt-3 text-base text-steel" role="status">
			{t('Worked out from {what}.', { what: `${have.text} ${r.ingredients[have.line]?.food}` })}
			<button
				type="button"
				class="ml-1 min-h-10 font-semibold text-foreground underline underline-offset-4"
				onclick={() => (have = null)}
			>
				{t('As in the recipe')}
			</button>
		</p>
	{:else if r.ingredients.some(usable)}
		<p class="mt-3 text-base text-steel">
			{t('Tap an amount to enter how much you have. The rest follows.')}
		</p>
	{/if}

	<ul class="mt-4 grid grid-cols-[auto_1fr_auto_auto] gap-x-3 divide-y">
		{#each r.ingredients as i, n (n)}
			{@const scaled = [scaleAmount(i.amount, factor), i.unit].filter(Boolean).join(' ')}
			<li class="col-span-4 grid grid-cols-subgrid py-2 leading-snug">
				<Amount
					text={have?.line === n ? have.text : scaled}
					name={i.food}
					picked={have?.line === n}
					onhave={usable(i) ? (typed: string) => onhave(n, typed) : undefined}
				/>
				<span>
					{i.food}
					{#if i.note}<span class="text-steel">({scaleNote(i.note, factor)})</span>{/if}
				</span>
				{#if i.buy && prices}
					<PriceTag
						name={i.food}
						price={priceFor(prices, i.buy.key)}
						cost={costs[n]}
						open={open === n}
						onclick={() => (open = open === n ? null : n)}
					/>
				{/if}
				{#if i.buy && !r.guest}
					{@const done = listed.includes(n)}
					<button
						type="button"
						class="col-start-4 -my-2 -mr-1.5 grid h-11 w-9 place-items-center text-steel transition hover:text-foreground active:scale-90"
						aria-label={done
							? t('On the shopping list: {name}', { name: i.food })
							: t('Put on the shopping list: {name}', { name: i.food })}
						disabled={done}
						onclick={() => shop(n)}
					>
						{#if done}
							<span class="grid size-6 place-items-center rounded-full bg-saffron text-foreground">
								<MovingIcon icon={Check} size={14} strokeWidth={3} animate />
							</span>
						{:else}
							<MovingIcon icon={ShoppingCart} />
						{/if}
					</button>
				{/if}
				{#if i.buy && prices && open === n}
					<div class="col-span-4" transition:unfold>
						<PriceForm price={priceOf(i.buy)} onsave={save} />
					</div>
				{/if}
			</li>
		{/each}
	</ul>
	{#if error}<p class="pt-3 text-lingon" role="alert">{error}</p>{/if}
	{#if total}
		<p class="mt-3 flex flex-wrap justify-between gap-x-3 border-t pt-3" role="status">
			<span class="font-semibold">{t('About {sum}', { sum: euros(total) })}</span>
			{#if uncounted}<span class="text-steel">{t('Not counted: {n}', { n: uncounted })}</span>{/if}
		</p>
	{/if}
	{#if !r.guest}{#key r.id}<PlanAndShop id={r.id} servings={portions} />{/key}{/if}
</section>
