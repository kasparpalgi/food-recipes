// Small HTML helpers for the importer: page bytes to text, entities, readable text.
const NAMED: Record<string, string> = {
	amp: '&',
	lt: '<',
	gt: '>',
	quot: '"',
	apos: "'",
	nbsp: ' ',
	ndash: '–',
	mdash: '—',
	hellip: '…',
	rsquo: '’',
	lsquo: '‘',
	rdquo: '”',
	ldquo: '“',
	bdquo: '„',
	deg: '°',
	frac12: '½',
	frac14: '¼',
	frac34: '¾',
	auml: 'ä',
	ouml: 'ö',
	uuml: 'ü',
	otilde: 'õ',
	scaron: 'š',
	Auml: 'Ä',
	Ouml: 'Ö',
	Uuml: 'Ü',
	Otilde: 'Õ',
	Scaron: 'Š',
	eacute: 'é',
	egrave: 'è',
	ccedil: 'ç',
	ntilde: 'ñ'
};

const codePoint = (n: number) => (n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : '');

export const decodeEntities = (s: string) =>
	s.replace(
		/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi,
		(all: string, hex?: string, dec?: string, name: string = '') =>
			hex ? codePoint(parseInt(hex, 16)) : dec ? codePoint(Number(dec)) : (NAMED[name] ?? all)
	);

/** HTML to its non-empty text lines: one per block element or <br>. */
export function textLines(html: string): string[] {
	const text = html
		.replace(/<!--[\s\S]*?-->/g, '')
		.replace(/<(script|style|svg|noscript|template|nav|footer)\b[\s\S]*?<\/\1\s*>/gi, '\n')
		.replace(/<\/?(p|div|br|li|ul|ol|h\d|tr|table|section|article|header|dt|dd)\b[^>]*>/gi, '\n')
		.replace(/<\/?[a-z][^>]*>/gi, ' ');
	return decodeEntities(text)
		.split('\n')
		.map((l) => l.replace(/\s+/g, ' ').trim())
		.filter(Boolean);
}

/** Older Estonian sites are not always UTF-8: trust the header, then the page's own <meta>. */
export function decodePage(bytes: ArrayBuffer, contentType: string): string {
	const head = new TextDecoder('latin1').decode(bytes.slice(0, 2048));
	const charset = /charset=["']?([\w-]+)/i;
	const label = (contentType.match(charset) ?? head.match(charset))?.[1] ?? 'utf-8';
	try {
		return new TextDecoder(label).decode(bytes);
	} catch {
		return new TextDecoder().decode(bytes); // unknown charset name
	}
}

/** The share picture: <meta property="og:image" content="…">, attributes in either order. */
export function ogImage(html: string): string | null {
	const tag = html.match(/<meta\b[^>]*\bproperty=["']?og:image["'\s][^>]*>/i)?.[0];
	const src = tag?.match(/\bcontent=["']([^"']+)["']/i)?.[1];
	return src ? decodeEntities(src) : null;
}
