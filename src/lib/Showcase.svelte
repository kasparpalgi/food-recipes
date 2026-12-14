<!-- Beside the login: photos of the dishes everyone gave 5 stars, drifting slowly to the right.
     Until they come (or with none), the logo on navy. -->
<script lang="ts">
	import { api } from './api';

	let pictures = $state<string[]>([]);
	api<{ pictures: string[] }>('/api/showcase').then(
		(r) => (pictures = r.pictures),
		() => {}
	);
	/** One row on a phone, three beside the form, each starting further along the list, and
	 *  at least 10 long, so that a row is wider than the panel. */
	function rowOf(n: number) {
		const start = (n * 5) % pictures.length;
		let row = [...pictures.slice(start), ...pictures.slice(0, start)];
		while (row.length < 10) row = [...row, ...row];
		return row;
	}
	const hide = (e: Event) => ((e.currentTarget as HTMLElement).style.display = 'none');
</script>

<div class="absolute inset-0 flex flex-col justify-center gap-3 bg-navy py-3 lg:gap-4 lg:py-4">
	{#if pictures.length < 3}
		<img src="/logo.svg" alt="" class="m-auto h-full max-h-[28rem] object-contain" />
	{:else}
		{#each [0, 1, 2] as n (n)}
			<div class={['min-h-0 flex-1 overflow-hidden', n > 0 && 'hidden lg:block']}>
				<!-- Twice over, so that sliding by half shows the same row again. -->
				<div
					class="drift flex h-full w-max gap-3 pr-3 lg:gap-4 lg:pr-4"
					style:animation-duration="{90 + n * 25}s"
				>
					{#each [...rowOf(n), ...rowOf(n)] as src, i (i)}
						<img
							{src}
							alt=""
							referrerpolicy="no-referrer"
							loading="lazy"
							onerror={hide}
							class="aspect-[4/3] h-full rounded-xl object-cover"
						/>
					{/each}
				</div>
			</div>
		{/each}
	{/if}
</div>

<style>
	.drift {
		animation: drift linear infinite;
	}
	@keyframes drift {
		from {
			transform: translateX(-50%);
		}
		to {
			transform: translateX(0);
		}
	}
</style>
