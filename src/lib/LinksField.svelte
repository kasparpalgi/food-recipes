<!-- In the recipe form: any number of links, each with a comment. -->
<script lang="ts">
	import Plus from '@jis3r/icons/icons/plus';
	import X from '@jis3r/icons/icons/x';
	import Button from './Button.svelte';
	import { t } from './lang.svelte';
	import { unfold } from './motion';
	import MovingIcon from './MovingIcon.svelte';
	import type { Link } from './recipes';

	let { links = $bindable() }: { links: Link[] } = $props();
</script>

<fieldset class="text-sm text-steel">
	<legend class="mb-1.5">{t('Links')}</legend>
	{#each links as link, n (link)}
		<div class="flex items-center gap-1 pb-3" transition:unfold>
			<div class="flex flex-1 flex-col gap-1.5">
				<input
					class="input"
					type="url"
					name="link"
					aria-label={t('Link')}
					placeholder="https://"
					bind:value={link.url}
				/>
				<input
					class="input"
					name="comment"
					maxlength="500"
					aria-label={t('Comment')}
					placeholder={t('Comment')}
					bind:value={link.comment}
				/>
			</div>
			<button
				type="button"
				class="grid size-11 place-items-center rounded-full transition hover:bg-muted hover:text-lingon active:scale-90"
				aria-label={t('Remove the link')}
				onclick={() => links.splice(n, 1)}
			>
				<MovingIcon icon={X} />
			</button>
		</div>
	{/each}
	<Button
		variant="outline"
		class="bg-card text-foreground"
		disabled={links.length >= 20}
		onclick={() => links.push({ url: '', comment: '' })}
	>
		<MovingIcon icon={Plus} />{t('Add a link')}
	</Button>
</fieldset>
