<script lang="ts">
	import { apiHealth } from '#lib';

	const health = apiHealth();
</script>

<main class="mx-auto max-w-xl p-6">
	<h1 class="text-2xl font-semibold">Retseptid</h1>
	<p class="mt-2 text-sm text-gray-500">
		{#await health}
			Checking the API…
		{:then h}
			API {h.ok ? 'ok' : 'down'}{h.db ? ', database ok' : ''}
		{:catch}
			API not reachable
		{/await}
	</p>
</main>
