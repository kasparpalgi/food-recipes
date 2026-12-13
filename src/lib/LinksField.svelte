<!-- In the recipe form: any number of links, each with a comment. -->
<script lang="ts">
	import Plus from '@jis3r/icons/icons/plus';
	import X from '@jis3r/icons/icons/x';
	import { Button } from './components/ui/button';
	import { t } from './lang.svelte';
	import type { Link } from './recipes';

	let { links = $bindable(), input }: { links: Link[]; input: string } = $props();
</script>

<fieldset class="flex flex-col gap-2 text-sm text-moss">
	<legend class="mb-1.5">{t('Links')}</legend>
	{#each links as link, n (link)}
		<div class="flex items-start gap-2">
			<div class="flex flex-1 flex-col gap-1.5">
				<input
					class={input}
					type="url"
					aria-label={t('Link')}
					placeholder="https://"
					bind:value={link.url}
				/>
				<input
					class={input}
					maxlength="500"
					aria-label={t('Comment')}
					placeholder={t('Comment')}
					bind:value={link.comment}
				/>
			</div>
			<button
				type="button"
				class="grid size-11 place-items-center rounded-full hover:text-lingon"
				aria-label={t('Remove the link')}
				onclick={() => links.splice(n, 1)}
			>
				<X size={18} />
			</button>
		</div>
	{/each}
	<Button
		variant="outline"
		class="h-10 self-start rounded-xl"
		disabled={links.length >= 20}
		onclick={() => links.push({ url: '', comment: '' })}
	>
		<span aria-hidden="true"><Plus size={16} /></span>
		{t('Add a link')}
	</Button>
</fieldset>
