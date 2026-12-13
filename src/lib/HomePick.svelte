<!-- Which home is open, for who has several. Not on a recipe's pages: the recipe may not be in the
     other home, and a half-written one would be lost. -->
<script lang="ts">
	import House from '@jis3r/icons/icons/house';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { household, openHome } from './homes-state.svelte';
	import { t } from './lang.svelte';
	import MovingIcon from './MovingIcon.svelte';

	const shown = $derived(
		(household.now?.homes.length ?? 0) > 1 &&
			!page.url.pathname.startsWith(`${resolve('/')}recipes/`)
	);
</script>

{#if shown}
	<label class="relative flex min-w-0 items-center">
		<span class="sr-only">{t('Home')}</span>
		<span class="pointer-events-none absolute left-3 flex"><MovingIcon icon={House} /></span>
		<select
			name="home"
			class="input h-11 truncate bg-card py-0 pl-9.5"
			value={household.now?.home}
			onchange={(e) => {
				const select = e.currentTarget;
				// No connection: it stays on the open one.
				openHome(Number(select.value)).catch(
					() => (select.value = String(household.now?.home ?? ''))
				);
			}}
		>
			{#each household.now?.homes ?? [] as h (h.id)}<option value={h.id}>{h.name}</option>{/each}
		</select>
	</label>
{/if}
