<!-- The four places: at the bottom where a thumb reaches, on a bigger screen across the top. -->
<script lang="ts">
	import Archive from '@jis3r/icons/icons/archive';
	import BookOpenText from '@jis3r/icons/icons/book-open-text';
	import CalendarDays from '@jis3r/icons/icons/calendar-days';
	import Plus from '@jis3r/icons/icons/plus';
	import ShoppingCart from '@jis3r/icons/icons/shopping-cart';
	import UserRound from '@jis3r/icons/icons/user-round';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import logo from './assets/favicon.svg';
	import Button from './Button.svelte';
	import HomePick from './HomePick.svelte';
	import { t } from './lang.svelte';
	import MovingIcon from './MovingIcon.svelte';

	const tabs = $derived([
		{ href: resolve('/'), label: t('Recipes'), icon: BookOpenText },
		{ href: resolve('/week'), label: t('Week'), icon: CalendarDays },
		{ href: resolve('/pantry'), label: t('Pantry'), icon: Archive },
		{ href: resolve('/shopping'), label: t('Shopping'), icon: ShoppingCart }
	]);
	const path = $derived(page.url.pathname);
	/** The tab this page is under; -1 on the account page. What to cook is the pantry's. */
	const at = $derived(
		path.startsWith(`${resolve('/')}recipes/`)
			? 0
			: path === resolve('/suggest')
				? 2
				: tabs.findIndex((tab) => tab.href === path)
	);
</script>

<header
	class="fixed inset-x-0 bottom-0 z-20 h-16 border-t bg-background md:sticky md:top-0 md:bottom-auto md:border-t-0 md:border-b"
	style:view-transition-name="bar"
>
	<div class="mx-auto flex h-full max-w-[82rem] items-center gap-6 md:px-6">
		<a
			href={resolve('/')}
			class="hidden shrink-0 rounded-lg transition-transform hover:-rotate-6 active:scale-95 md:block"
			aria-label={t('All recipes')}
		>
			<img src={logo} alt="" class="size-10" />
		</a>
		<nav class="relative flex-1 md:flex-none" aria-label={t('Main')}>
			<!-- Slides to the tab that is on. -->
			<span
				class={[
					'absolute inset-y-0 left-0 w-1/4 transition duration-350 ease-out',
					at < 0 && 'opacity-0'
				]}
				style:translate="{Math.max(at, 0) * 100}%"
			>
				<span
					class="mx-auto mt-1.5 block h-7.5 w-15 rounded-full bg-chanterelle md:mt-0 md:h-full md:w-full"
				></span>
			</span>
			<ul class="relative grid grid-cols-4">
				{#each tabs as { href, label, icon }, n (href)}
					<li>
						<!-- eslint-disable svelte/no-navigation-without-resolve -- resolved above -->
						<a
							{href}
							aria-current={n === at ? 'page' : undefined}
							class={[
								'flex h-15 flex-col items-center gap-1.5 pt-2.5 text-xs transition-colors md:h-11 md:flex-row md:justify-center md:gap-2 md:rounded-full md:px-3 md:pt-0 md:text-base lg:px-5',
								n === at ? 'font-semibold' : 'text-moss hover:text-foreground'
							]}
						>
							<MovingIcon {icon} size={22} animate={n === at} />
							{label}
						</a>
						<!-- eslint-enable svelte/no-navigation-without-resolve -->
					</li>
				{/each}
			</ul>
		</nav>
		<div class="ml-auto hidden gap-2 md:flex">
			<!-- On a smaller screen it is above the page: +layout.svelte. -->
			<div class="w-44 max-xl:hidden"><HomePick /></div>
			<Button href={resolve('/recipes/new')} class="max-lg:w-11 max-lg:px-0">
				<MovingIcon icon={Plus} />
				<span class="max-lg:sr-only">{t('Add recipe')}</span>
			</Button>
			<Button
				href={resolve('/account')}
				variant="outline"
				class="size-11 bg-card px-0"
				aria-label={t('Account and sharing')}
			>
				<MovingIcon icon={UserRound} size={20} />
			</Button>
		</div>
	</div>
</header>
