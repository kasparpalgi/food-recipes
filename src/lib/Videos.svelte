<!-- At the bottom of the recipe page: its YouTube links, to watch right here. -->
<script lang="ts">
	import { t } from './lang.svelte';
	import Linked from './Linked.svelte';
	import type { Link } from './recipes';
	import { playerOf, youtubeId } from './video';

	let { links }: { links: Link[] } = $props();
	const videos = $derived(
		links.flatMap((l) => {
			const id = youtubeId(l.url);
			return id ? [{ id, comment: l.comment }] : [];
		})
	);
</script>

{#if videos.length}
	<section class="mt-12">
		<h2 class="text-3xl">{t('Videos')}</h2>
		<div class="mt-5 grid gap-6 lg:grid-cols-2">
			{#each videos as v, n (n)}
				<figure>
					<iframe
						class="aspect-video w-full rounded-lg bg-muted"
						src={playerOf(v.id)}
						title={v.comment || t('Video')}
						loading="lazy"
						referrerpolicy="strict-origin-when-cross-origin"
						allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
						allowfullscreen
					></iframe>
					{#if v.comment}<figcaption class="mt-2 text-steel">
							<Linked text={v.comment} />
						</figcaption>{/if}
				</figure>
			{/each}
		</div>
	</section>
{/if}
