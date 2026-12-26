// List filters, kept in the page URL so a filter can be bookmarked. Shared by the app
// (filter bar) and the Worker (SQL), so both read the URL the same way.

const RATED = ['mine', 'average', 'nobody'] as const;
const SORTS = ['random', 'newest', 'stars', 'quick', 'idle', 'title'] as const;
/** The order of the list, see sort.ts. */
export type Sort = (typeof SORTS)[number];

export type Filters = {
	q: string;
	/** One category, or '' for all. */
	category: string;
	/** Max prep minutes. */
	prep: number | null;
	/** Max prep + cook minutes. */
	total: number | null;
	/** Must have every one of these tags (equipment is tags too). */
	tags: string[];
	/** Must have none of these: "no oven" is not=oven. */
	not: string[];
	/** Country codes, see flags.ts: the title has the flag of any one of these. */
	flags: string[];
	/** Min stars, 1–5. */
	stars: number | null;
	/** Whose stars: mine, the home's average, or "nobody gave it fewer". */
	rated: (typeof RATED)[number];
	/** With "nobody": only recipes that everyone in the home has rated. */
	all: boolean;
	/** Not made for this many days; dishes never made count too. */
	idle: number | null;
	/** Only the best-rated recipe of each category, each with a "show all". */
	best: boolean;
	/** Put in order by the app; the Worker always answers by title. */
	sort: Sort;
};

function int(v: string | null, max: number): number | null {
	const n = Number(v);
	return v && Number.isInteger(n) && n > 0 ? Math.min(n, max) : null;
}

/** URLSearchParams, or the read-only kind page.url has. */
type Params = Pick<URLSearchParams, 'get' | 'getAll'>;

const names = (p: Params, key: string) => [
	...new Set(
		p
			.getAll(key)
			.map((t) => t.trim().toLowerCase())
			.filter((t) => t && t.length <= 40)
			.slice(0, 20)
	)
];

export function readFilters(p: Params): Filters {
	return {
		q: (p.get('q') ?? '').trim().slice(0, 100),
		category: (p.get('category') ?? '').trim().slice(0, 60),
		prep: int(p.get('prep'), 10_000),
		total: int(p.get('total'), 10_000),
		tags: names(p, 'tag'),
		not: names(p, 'not'),
		flags: names(p, 'flag').filter((c) => /^[a-z]{2}$/.test(c)),
		stars: int(p.get('stars'), 5),
		rated: RATED.find((r) => r === p.get('rated')) ?? 'mine',
		all: p.get('all') === '1',
		idle: int(p.get('idle'), 3650),
		best: p.get('best') === '1',
		sort: SORTS.find((s) => s === p.get('sort')) ?? 'random'
	};
}

/** The query string for filters, without the "?"; '' when nothing is set. */
export function writeFilters(f: Filters): string {
	const p = new URLSearchParams();
	if (f.q) p.set('q', f.q);
	if (f.category) p.set('category', f.category);
	for (const k of ['prep', 'total', 'stars', 'idle'] as const) if (f[k]) p.set(k, String(f[k]));
	if (f.rated !== 'mine') p.set('rated', f.rated);
	if (f.all) p.set('all', '1');
	if (f.best) p.set('best', '1');
	if (f.sort !== 'random') p.set('sort', f.sort);
	for (const t of f.tags) p.append('tag', t);
	for (const t of f.not) p.append('not', t);
	for (const c of f.flags) p.append('flag', c);
	return p.toString();
}

/** How many filters are on, for the "Filters (3)" button. */
export const activeCount = (f: Filters) =>
	[f.prep, f.total, f.stars, f.idle].filter(Boolean).length +
	f.tags.length +
	f.not.length +
	f.flags.length;

/** A tag chip cycles: off → must have → must not have → off. */
export function cycleTag(f: Filters, tag: string): Filters {
	const drop = (l: string[]) => l.filter((t) => t !== tag);
	if (f.tags.includes(tag)) return { ...f, tags: drop(f.tags), not: [...f.not, tag] };
	if (f.not.includes(tag)) return { ...f, not: drop(f.not) };
	return { ...f, tags: [...f.tags, tag] };
}
