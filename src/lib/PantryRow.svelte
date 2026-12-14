<!-- One food at home: best before, "always have", and out when it is used up. -->
<script lang="ts">
	import CalendarDays from '@jis3r/icons/icons/calendar-days';
	import X from '@jis3r/icons/icons/x';
	import { foodName } from './food-names';
	import { lang, t } from './lang.svelte';
	import MovingIcon from './MovingIcon.svelte';
	import { isSoon, type PantryItem } from './pantry';
	import { dayMonth, daysUntil } from './plan';

	let {
		item,
		today,
		disabled,
		onchange,
		ondrop
	}: {
		item: PantryItem;
		today: string;
		disabled: boolean;
		onchange: (item: PantryItem) => void;
		ondrop: () => void;
	} = $props();

	function left(day: string): string {
		const n = daysUntil(day, today);
		if (n < 0) return t('past its date');
		if (n === 0) return t('use today');
		return n === 1 ? t('1 day left') : t('{n} days left', { n });
	}
	/** With the year only when it is another one. */
	const date = (day: string) =>
		day.slice(0, 4) === today.slice(0, 4)
			? dayMonth(day)
			: new Date(day).toLocaleDateString(lang.locale, { dateStyle: 'medium', timeZone: 'UTC' });
	const name = $derived(foodName(lang.now, item));
</script>

<div class="flex items-start gap-2 py-2.5">
	<div class="min-w-0 flex-1">
		<p class="text-lg leading-snug wrap-break-word">
			{name}
			{#if item.amount}<span class="text-base opacity-75">
					{item.amount.replace(/\bsome$/, t('some'))}
				</span>{/if}
		</p>
		<div class="flex flex-wrap items-center gap-x-4 text-sm">
			<!-- The date itself is the button: it opens the phone's own calendar. -->
			<label
				class={[
					'relative flex min-h-9 items-center gap-1.5 underline decoration-dotted underline-offset-4 has-focus-visible:outline-3 has-focus-visible:outline-ring',
					isSoon(item, today) && 'font-semibold'
				]}
			>
				<MovingIcon icon={CalendarDays} size={15} />
				{item.expires ? `${date(item.expires)}, ${left(item.expires)}` : t('Add best before')}
				<input
					type="date"
					name="expires"
					class="absolute inset-0 w-full cursor-pointer opacity-0"
					aria-label={t('Best before: {name}', { name })}
					value={item.expires ?? ''}
					{disabled}
					onclick={(e) => e.currentTarget.showPicker?.()}
					onchange={(e) => onchange({ ...item, expires: e.currentTarget.value || null })}
				/>
			</label>
			<label class="flex min-h-9 items-center gap-2">
				<input
					type="checkbox"
					name="always"
					class="size-4.5"
					checked={item.always}
					{disabled}
					onchange={(e) => onchange({ ...item, always: e.currentTarget.checked })}
				/>
				{t('Always have')}
			</label>
		</div>
	</div>
	<button
		class="-mr-2 grid size-11 shrink-0 place-items-center rounded-full transition hover:bg-foreground/10 active:scale-90"
		aria-label={t('Used up: {name}', { name })}
		{disabled}
		onclick={ondrop}
	>
		<MovingIcon icon={X} />
	</button>
</div>
