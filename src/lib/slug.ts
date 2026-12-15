// A recipe's address: /recipes/12-kukeseenekaste. Only the number counts. The words are for
// people and search engines, so a link with an old or translated title still opens it.

/** "Kõrvitsa-püree!" → "korvitsa-puree". '' when nothing latin is left. */
export const slugOf = (title: string) =>
	title
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.slice(0, 60)
		.replace(/^-+|-+$/g, '');

/** The [id] in /recipes/[id]. */
export const recipeParam = (r: { id: number; title: string }) =>
	[r.id, slugOf(r.title)].filter(Boolean).join('-');

/** The recipe's number back from it. */
export const idOf = (param: string) => parseInt(param, 10);
