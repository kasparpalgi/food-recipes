// Web addresses written in a recipe's text, to show as links.

/** Ends an address: what usually closes the sentence around it, not the address itself. */
const TAIL = /[.,;:!?'")\]]+$/;

/** The text in plain parts and addresses (href set). "www.…" gets https://. */
export function linkify(text: string): { text: string; href?: string }[] {
	const parts: { text: string; href?: string }[] = [];
	let at = 0;
	for (const m of text.matchAll(/\b(?:https?:\/\/|www\.)[^\s<>"]+/gi)) {
		const url = m[0].replace(TAIL, '');
		const href = /^www\./i.test(url) ? `https://${url}` : url;
		if (!URL.canParse(href)) continue;
		if (m.index > at) parts.push({ text: text.slice(at, m.index) });
		parts.push({ text: url, href });
		at = m.index + url.length;
	}
	if (at < text.length) parts.push({ text: text.slice(at) });
	return parts;
}
