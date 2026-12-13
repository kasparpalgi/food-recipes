// A label opens into its recipe and closes back into the list. For that moment its parts have a
// name, so the browser carries each from one page to the other (+layout.svelte starts it).
export const opening = $state<{ id: number | null }>({ id: null });

/** For style:view-transition-name. */
export const carried = (id: number, part: 'label' | 'picture' | 'title' | 'facts' | 'log') =>
	opening.id === id ? part : undefined;
