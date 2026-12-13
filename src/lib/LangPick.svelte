<!-- Estonian or English, for this device. -->
<script lang="ts">
	import { LANGS, type Lang } from './i18n';
	import { lang } from './lang.svelte';
</script>

<div
	class="inline-flex rounded-lg bg-muted p-0.5 text-sm"
	role="group"
	aria-label="Keel / Language"
>
	{#each Object.entries(LANGS) as [code, name] (code)}
		<button
			type="button"
			lang={code}
			aria-pressed={lang.now === code}
			class={[
				'rounded-md px-3 py-1.5 transition-colors',
				lang.now === code ? 'bg-card font-semibold shadow-sm' : 'text-moss'
			]}
			onclick={() => lang.set(code as Lang)}
		>
			{name}
		</button>
	{/each}
</div>
