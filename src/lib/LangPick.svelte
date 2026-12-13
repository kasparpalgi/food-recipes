<!-- Estonian or English, for this device. -->
<script lang="ts">
	import { LANGS, type Lang } from './i18n';
	import { lang } from './lang.svelte';
	import Pick from './Pick.svelte';
</script>

<Pick
	label="Keel / Language"
	options={Object.entries(LANGS) as [Lang, string][]}
	value={lang.now}
	onpick={(next: Lang) => lang.set(next)}
/>
