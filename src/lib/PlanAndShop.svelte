<!-- Under a recipe's ingredients: put them on the shopping list, or the dish on a day. -->
<script lang="ts">
	import CalendarDays from '@jis3r/icons/icons/calendar-days';
	import Check from '@jis3r/icons/icons/check';
	import ShoppingCart from '@jis3r/icons/icons/shopping-cart';
	import Button from './Button.svelte';
	import { t } from './lang.svelte';
	import { pop, unfold } from './motion';
	import MovingIcon from './MovingIcon.svelte';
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

<div class="mt-5 grid gap-2">
	<Button
		disabled={busy}
		onclick={() => run(() => shopRecipe(id, servings), t('Added to the shopping list.'))}
	>
		<MovingIcon icon={ShoppingCart} />
		{t('Add to shopping list')}
	</Button>
	<Button
		variant="outline"
		class="bg-card"
		aria-expanded={picking}
		onclick={() => (picking = !picking)}
	>
		<MovingIcon icon={CalendarDays} animate={picking} />
		{t('Plan for…')}
	</Button>
</div>

{#if picking}
	<div class="grid grid-cols-4 gap-1.5 pt-2" transition:unfold>
		{#each sevenDays(today()) as day, n (day)}
			<button
				class="rounded-lg bg-tint py-2 text-center leading-tight transition hover:bg-field hover:text-on active:scale-94"
				disabled={busy}
				onclick={() =>
					run(
						() => planRecipe(day, id, servings),
						t('Planned: {day}.', { day: `${weekday(day)} ${dayMonth(day)}` })
					)}
			>
				<span class="block font-semibold">{n ? weekday(day, 'short') : t('Today')}</span>
				<span class="text-sm">{dayMonth(day)}</span>
			</button>
		{/each}
	</div>
{/if}

<div role="status">
	{#if done}
		<p class="flex items-center gap-2 pt-3" in:pop>
			<span class="grid size-6 place-items-center rounded-full bg-chanterelle">
				<MovingIcon icon={Check} size={14} strokeWidth={3} animate />
			</span>
			{done}
		</p>
	{/if}
</div>
{#if error}<p class="pt-3 text-lingon" role="alert">{error}</p>{/if}
