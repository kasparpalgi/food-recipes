<script lang="ts">
	import { resolve } from '$app/paths';
	import { RecipeForm } from '#lib';
</script>

<main class="mx-auto max-w-2xl px-4 pt-4 pb-12">
	<a class="text-moss" href={resolve('/')}>← All recipes</a>
	<h1 class="mt-2 text-4xl">New recipe</h1>
	<RecipeForm />
</main>
