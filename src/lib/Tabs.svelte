<!-- The four places, at the bottom where a thumb reaches. -->
<script lang="ts">
	import Archive from '@jis3r/icons/icons/archive';
	import BookOpenText from '@jis3r/icons/icons/book-open-text';
	import CalendarDays from '@jis3r/icons/icons/calendar-days';
	import ShoppingCart from '@jis3r/icons/icons/shopping-cart';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { t } from './lang.svelte';

	const path = $derived(page.url.pathname);
	const tabs = $derived([
		{
			href: resolve('/'),
			label: t('Recipes'),
			Icon: BookOpenText,
			on: path === resolve('/') || path.startsWith(resolve('/') + 'recipes')
		},
		{ href: resolve('/week'), label: t('Week'), Icon: CalendarDays, on: path === resolve('/week') },
		{
			href: resolve('/pantry'),
			label: t('Pantry'),
			Icon: Archive,
			on: path === resolve('/pantry')
		},
		{
			href: resolve('/shopping'),
			label: t('Shopping'),
			Icon: ShoppingCart,
			on: path === resolve('/shopping')
		}
	]);
</script>

<nav class="sticky bottom-0 z-20 border-t bg-background" aria-label={t('Main')}>
	<ul class="mx-auto flex h-16 max-w-2xl">
		{#each tabs as { href, label, Icon, on } (href)}
			<li class="flex-1">
				<!-- eslint-disable svelte/no-navigation-without-resolve -- resolved above -->
				<a
					{href}
					aria-current={on ? 'page' : undefined}
					class={[
						'flex h-full flex-col items-center justify-center gap-0.5 text-xs outline-none focus-visible:bg-card',
						on ? 'font-semibold' : 'text-moss'
					]}
				>
					<span
						aria-hidden="true"
						class={['rounded-full px-4 py-0.5 transition-colors', on && 'bg-chanterelle']}
					>
						<Icon size={22} />
					</span>
					{label}
				</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			</li>
		{/each}
	</ul>
</nav>
