// YouTube links, to watch on the recipe page.

/** The YouTube video a link shows, or null when it shows none. */
export function youtubeId(link: string): string | null {
	if (!URL.canParse(link)) return null;
	const u = new URL(link);
	const host = u.hostname.replace(/^(www|m|music)\./, '');
	const id =
		host === 'youtu.be'
			? u.pathname.slice(1)
			: host === 'youtube.com' || host === 'youtube-nocookie.com'
				? (u.searchParams.get('v') ?? u.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1])
				: null;
	return id && /^[\w-]{11}$/.test(id) ? id : null;
}

/** The player for it, without YouTube's tracking cookies until it plays. */
export const playerOf = (id: string) => `https://www.youtube-nocookie.com/embed/${id}`;
