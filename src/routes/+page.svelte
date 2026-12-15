<!-- Logged in: the recipes. Logged out: the landing page, with the pick of the day. -->
<script lang="ts">
	import { auth, Landing } from '#lib';
	import RecipeList from './RecipeList.svelte';
</script>

{#if auth.user}<RecipeList />{:else}<Landing />{/if}
