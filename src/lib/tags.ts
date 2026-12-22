// Tags are saved in English, so a filter finds the same recipes in either language. The ones
// below show in the app's language and can be typed in either; any other tag stays as written.
export const STARTER_TAGS = [
	'easy',
	'healthy',
	'unhealthy',
	'light',
	'filling',
	'start the day before',
	'freezes well',
	'season'
];
export const EQUIPMENT = ['grill', 'oven', 'stove', 'air fryer', 'no cooking'];

export const TAGS_ET: Record<string, string> = {
	easy: 'lihtne',
	healthy: 'tervislik',
	unhealthy: 'ebatervislik',
	light: 'kerge',
	filling: 'toitev',
	'start the day before': 'alusta eelmisel päeval',
	'freezes well': 'sobib külmutada',
	season: 'hooajaline',
	grill: 'grill',
	oven: 'ahi',
	stove: 'pliit',
	'air fryer': 'kuumaõhufritüür',
	'no cooking': 'ilma kuumutamata',
	main: 'põhiroog',
	side: 'lisand',
	snack: 'suupiste',
	appetizer: 'eelroog',
	soup: 'supp',
	sauce: 'kaste',
	bread: 'leib ja sai',
	pickled: 'marineeritud',
	preserve: 'hoidis',
	armenian: 'armeenia',
	georgian: 'gruusia',
	polish: 'poola'
};

/** Tags that name a cuisine: the schema.org Recipe gives them as `recipeCuisine`. */
export const CUISINES = ['armenian', 'georgian', 'polish'];

const KEYS = new Map(Object.entries(TAGS_ET).map(([key, et]) => [et, key]));

/** The saved form of a typed tag: "Ahi" and "oven" are both "oven". */
export function tagKey(typed: string): string {
	const tag = typed.trim().toLowerCase();
	return KEYS.get(tag) ?? tag;
}

/** Comma separated text to saved tags, each once. */
export const readTags = (text: string) => [...new Set(text.split(',').map(tagKey).filter(Boolean))];
