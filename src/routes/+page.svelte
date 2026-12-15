<!-- Logged in: the recipes. Logged out: the pick of the day, then every public recipe, read-only. -->
<script lang="ts">
	import { auth, Landing, NAME, SLOGAN, t } from '#lib';
	import RecipeList from './RecipeList.svelte';
</script>

<svelte:head><title>{NAME} · {auth.user ? t('Recipes') : SLOGAN}</title></svelte:head>

{#if auth.user}<RecipeList />{:else}<Landing /><RecipeList guest />{/if}
