// Which home this device has open. The Worker checks that I am in it, or opens my first one.
const KEY = 'home';
const store = typeof localStorage === 'undefined' ? null : localStorage;
// Read once, so that a tab keeps its home when another tab opens another one.
let open = store?.getItem(KEY) ?? null;

export const openedHome = {
	get: () => open,
	set(id: number | null) {
		open = id === null ? null : String(id);
		if (open) store?.setItem(KEY, open);
		else store?.removeItem(KEY);
	}
};
