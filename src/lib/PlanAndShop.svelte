<!-- Under a recipe's ingredients: put them on the shopping list, or the dish on a day. -->
<script lang="ts">
	import CalendarDays from '@jis3r/icons/icons/calendar-days';
	import ShoppingCart from '@jis3r/icons/icons/shopping-cart';
	import { slide } from 'svelte/transition';
	import { Button } from './components/ui/button';
	import { t } from './lang.svelte';
	import { dayMonth, planRecipe, sevenDays, weekday } from './plan';
	import { today } from './recipes';
	import { shopRecipe } from './shopping';

	let { id, servings }: { id: number; servings: number | null } = $props();
	let picking = $state(false);
	let busy = $state(false);
	let done = $state('');
	let error = $state('');

	async function run(call: () => Promise<unknown>, message: string) {
		busy = true;
		done = error = '';
		try {
			await call();
			done = message;
			picking = false;
		} catch (e) {
			error = (e as Error).message;
		}
		busy = false;
	}
</script>

<div class="mt-4 flex flex-wrap gap-2">
	<Button
		class="h-11 rounded-xl px-4 text-base"
		disabled={busy}
		onclick={() => run(() => shopRecipe(id, servings), t('Added to the shopping list.'))}
	>
		<span aria-hidden="true"><ShoppingCart size={18} /></span>
		{t('Add to shopping list')}
	</Button>
	<Button
		variant="outline"
		class="h-11 rounded-xl px-4 text-base"
		aria-expanded={picking}
		onclick={() => (picking = !picking)}
	>
		<span aria-hidden="true"><CalendarDays size={18} /></span>
		{t('Plan for…')}
	</Button>
</div>

{#if picking}
	<div class="flex flex-wrap gap-1.5 pt-3" transition:slide={{ duration: 200 }}>
		{#each sevenDays(today()) as day, n (day)}
			<button
				class="rounded-xl border bg-card px-3 py-2 text-base hover:border-moss/60 active:scale-95"
				disabled={busy}
				onclick={() =>
					run(
						() => planRecipe(day, id, servings),
						t('Planned: {day}.', { day: `${weekday(day)} ${dayMonth(day)}` })
					)}
			>
				{n ? weekday(day, 'short') : t('Today')}
				<span class="text-sm text-moss">{dayMonth(day)}</span>
			</button>
		{/each}
	</div>
{/if}

<p class="mt-3 text-base text-moss empty:hidden" role="status">{done}</p>
{#if error}<p class="mt-3 text-base text-lingon">{error}</p>{/if}
