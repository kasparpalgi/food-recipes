<!-- One food at home: best before, "always have", and out when it is used up. -->
<script lang="ts">
	import X from '@jis3r/icons/icons/x';
	import { lang, t } from './lang.svelte';
	import { isSoon, type PantryItem } from './pantry';
	import { daysUntil } from './plan';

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
	const date = (day: string) =>
		new Date(day).toLocaleDateString(lang.locale, { dateStyle: 'medium', timeZone: 'UTC' });
</script>

<li class="flex items-center gap-2 py-2">
	<div class="min-w-0 flex-1">
		<p class="text-lg leading-snug">
			{item.name}
			{#if item.amount}<span class="text-base text-moss">{item.amount}</span>{/if}
		</p>
		<div class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-moss">
			<label class="flex min-h-9 items-center gap-2">
				<input
					type="checkbox"
					class="size-5 accent-primary"
					checked={item.always}
					{disabled}
					onchange={(e) => onchange({ ...item, always: e.currentTarget.checked })}
				/>
				{t('Always have')}
			</label>
			<!-- The date itself is the button: it opens the phone's own calendar. -->
			<label
				class={[
					'relative flex min-h-9 items-center underline decoration-dotted underline-offset-4 has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
					isSoon(item, today) && 'font-semibold text-lingon'
				]}
			>
				{item.expires ? `${date(item.expires)}, ${left(item.expires)}` : t('Add best before')}
				<input
					type="date"
					class="absolute inset-0 cursor-pointer opacity-0"
					aria-label={t('Best before: {name}', { name: item.name })}
					value={item.expires ?? ''}
					{disabled}
					onclick={(e) => e.currentTarget.showPicker?.()}
					onchange={(e) => onchange({ ...item, expires: e.currentTarget.value || null })}
				/>
			</label>
		</div>
	</div>
	<button
		class="grid size-11 shrink-0 place-items-center rounded-full text-moss hover:text-lingon"
		aria-label={t('Used up: {name}', { name: item.name })}
		{disabled}
		onclick={ondrop}
	>
		<X size={18} />
	</button>
</li>
