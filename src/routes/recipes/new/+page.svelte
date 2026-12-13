<script lang="ts">
	import { resolve } from '$app/paths';
	import { RecipeForm } from '#lib';
</script>

<main class="mx-auto max-w-2xl p-4">
	<a class="text-gray-500" href={resolve('/')}>← All recipes</a>
	<h1 class="mt-2 text-2xl font-semibold">New recipe</h1>
	<RecipeForm />
</main>
