<!-- On the new recipe page: the AI suggests 10 dishes I have no recipe for, by my taste. "Add" puts
     one in the form, which the AI then fills in. -->
<script lang="ts">
	import Plus from '@jis3r/icons/icons/plus';
	import Sparkles from '@jis3r/icons/icons/sparkles';
	import { resolve } from '$app/paths';
	import Button from './Button.svelte';
	import { t } from './lang.svelte';
	import { pop } from './motion';
	import MovingIcon from './MovingIcon.svelte';
	import { minutes } from './recipes';
	import { ideas, type Idea } from './suggest';

	let { onpick }: { onpick: (title: string) => void } = $props();

	let pantry = $state(false);
	let wish = $state('');
	let busy = $state(false);
	let error = $state('');
	let found = $state.raw<Idea[] | null>(null);
	let picked = $state('');

	async function ask() {
		busy = true;
		error = '';
		try {
			found = await ideas(pantry, wish);
		} catch (e) {
			error = (e as Error).message;
		}
		busy = false;
	}
</script>

<section class="panel mt-4" aria-labelledby="ideas">
	<div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
		<div class="min-w-0 flex-1 basis-64">
			<h2 id="ideas" class="font-sans text-sm font-normal text-steel">
				{t('Or let the AI suggest')}
			</h2>
			<p class="mt-1 text-pretty">
				{t('10 dishes you have no recipe for yet, by your taste and the recipes you like.')}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved, with a hash -->
				<a class="text-steel underline underline-offset-4" href={`${resolve('/account')}#taste`}>
					{t('Change my taste')}
				</a>
			</p>
		</div>
		<label class="caption w-full">
			{t('Your own prompt, for this time')}
			<textarea
				class="input field-sizing-content"
				name="wish"
				rows="2"
				maxlength="1000"
				placeholder={t('e.g. only soups, nothing with fish, ready in 30 minutes')}
				bind:value={wish}></textarea>
		</label>
		<div class="flex w-full flex-wrap items-center justify-between gap-x-5 gap-y-2">
			<label class="flex min-h-11 items-center gap-2">
				<input type="checkbox" class="size-5" bind:checked={pantry} />
				{t('Consider my ingredients')}
			</label>
			<Button class="max-md:w-full" disabled={busy} onclick={ask}>
				<MovingIcon icon={Sparkles} animate={busy} />
				{busy ? t('Thinking…') : t('Suggest with AI')}
			</Button>
		</div>
	</div>
	{#if error}<p class="mt-3 text-sm text-lingon" role="alert">{error}</p>{/if}
	{#if found && !busy}
		<ol class="mt-3 divide-y divide-foreground/15" in:pop>
			{#each found as idea (idea.title)}
				<li class="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
					<div class="min-w-0 flex-1 basis-60">
						<h3 class="font-display text-xl leading-snug">
							{idea.title}
							{#if idea.minutes}<span class="text-base font-normal text-steel">
									· {minutes(idea.minutes)}
								</span>{/if}
						</h3>
						<p class="text-pretty text-steel">{idea.why}</p>
					</div>
					<Button
						variant="outline"
						class="bg-card"
						disabled={picked === idea.title}
						onclick={() => onpick((picked = idea.title))}
					>
						<MovingIcon icon={Plus} />
						{picked === idea.title ? t('In the form below') : t('Add')}
					</Button>
				</li>
			{/each}
		</ol>
		{#if !found.length}<p class="mt-2 text-steel">{t('Found no recipe that fits.')}</p>{/if}
	{/if}
</section>
