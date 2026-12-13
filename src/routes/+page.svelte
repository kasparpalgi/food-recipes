<script lang="ts">
	import { apiHealth, auth, logOut } from '#lib';

	const health = apiHealth();
</script>

<main class="mx-auto max-w-xl p-6">
	<header class="flex items-center justify-between">
		<h1 class="text-2xl font-semibold">Retseptid</h1>
		<div class="text-sm text-gray-600">
			{auth.user?.email}
			<button class="ml-2 underline" onclick={logOut}>Log out</button>
		</div>
	</header>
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
