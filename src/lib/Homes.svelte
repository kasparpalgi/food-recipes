<!-- On the account page: my homes, opening one and making a new one. -->
<script lang="ts">
	import Plus from '@jis3r/icons/icons/plus';
	import Button from './Button.svelte';
	import { createHome, household, openHome } from './homes-state.svelte';
	import { t } from './lang.svelte';
	import MovingIcon from './MovingIcon.svelte';

	let name = $state('');
	let error = $state('');
	let busy = $state(false);

	async function run(call: Promise<void>) {
		busy = true;
		error = '';
		await call.catch((e: Error) => (error = e.message));
		busy = false;
	}
</script>

<section class="panel">
	<h2 class="text-2xl">{t('My homes')}</h2>
	<p class="mt-2 text-moss">
		{t('Share each home with other people. Each has its own recipes, plan, list and pantry.')}
	</p>
	<ul class="mt-3 grid gap-1.5">
		{#each household.now?.homes ?? [] as h (h.id)}
			{@const on = h.id === household.now?.home}
			<li>
				<button
					class={[
						'flex min-h-12 w-full items-center justify-between gap-3 rounded-lg px-3.5 text-left transition',
						on ? 'bg-chanterelle font-semibold' : 'bg-muted hover:bg-border'
					]}
					aria-current={on}
					disabled={busy || on}
					onclick={() => run(openHome(h.id))}
				>
					<span class="min-w-0 truncate">{h.name}</span>
					<span class="shrink-0 text-sm">{on ? t('Open now') : t('Open')}</span>
				</button>
			</li>
		{/each}
	</ul>
	<form
		class="mt-4 flex gap-2"
		onsubmit={(e) => {
			e.preventDefault();
			void run(createHome(name));
		}}
	>
		<input
			class="input"
			name="home"
			aria-label={t('Name of the new home')}
			placeholder={t('Name of the new home')}
			maxlength="40"
			autocomplete="off"
			required
			bind:value={name}
		/>
		<Button type="submit" variant="outline" disabled={busy}>
			<MovingIcon icon={Plus} />{t('Add')}
		</Button>
	</form>
	{#if error}<p class="mt-3 text-lingon" role="alert">{error}</p>{/if}
</section>
