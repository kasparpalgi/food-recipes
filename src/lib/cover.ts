// Which drawing a recipe without a photo gets: the dish and what is in it are read from its
// title, in Estonian or English, then from its tags. The drawings are in ./cover/.

/** What a drawing is filled with. The first three found in the title are used. */
const BITS = {
	lemon: /sidrun|laim|lemon|lime/,
	juniper: /kadaka|mustik|juniper|blueberr/,
	olive: /oliiv|olive/,
	apple: /õun|apple/,
	cucumber: /kur[kg]|cucumber|gherkin/,
	onion: /sibul|porru|onion|leek/,
	carrot: /porgand|carrot/,
	chanterelle: /seen|šampinjon|puravi|mushroom|chanterelle/,
	tomato: /toma/,
	potato: /kartul|potato/,
	beet: /pee[td]|borš|beet/,
	pepper: /paprika|tšilli|pepper|chill?i/,
	egg: /muna|\begg/,
	berry: /maasik|vaarik|pohl|jõhvik|kirs|(?<!kadaka)marj|berr|cherr/,
	cheese: /juust|feta|mozzarella|cheese/,
	herb: /till|basiil|petersell|spinat|kapsa|küüslau|dill|basil|parsley|spinach|kale|garlic/
};
export type Bit = keyof typeof BITS;

/** The first dish that fits wins, so "pannkook" (pancake) comes before "kook" (cake). */
const DISHES = {
	jar: /marin|soolakur|hapukur|hapukaps|hoidis|moos|pickl|preserve|\bjam\b|kimchi/,
	fries: /friikart|\bfries\b/,
	boat: /khachapuri|ha[th]?šapuri/,
	pancakes: /pannko|vahvli|vahvel|pancake|waffle|crepe|blin/,
	bowl: /sup[pi]|borš|seljanka|soup|broth|ramen/,
	pasta: /pasta|spaget|makaron|nuud|noodle|carbonara/,
	frittata: /frittata|omlet|munapuder|omelet|scrambled/,
	sauce: /kast[em]|pesto|hummus|sauce|gravy|\bdip\b/,
	salad: /salat|salad|slaw/,
	dish: /vorm|lasan|lasagn|gratä|gratin|casserole|moussaka|bake\b/,
	pie: /piruka|pizza|pitsa|quiche|tart|\bpies?\b/,
	cake: /koo[kg]|tor[td]|keeks|küpsis|magusto|cake|cookie|brownie|muffin|dessert/,
	toast: /röst|sai[ad]?|leib|leiva|burger|toast|sandwich|bread/,
	rolls: /dolma|rull|roll|sushi|wrap|tortilla|burrito/,
	skewer: /kebab|šaš|varda|varras|grill|bbq|skewer/,
	fish: /kala|lõhe|forell|räim|heering|tursk|fish|salmon|trout|\bcod\b|tuna/,
	plate: /ris[oi]t|riis|pilaf|plov|\brice\b|paella/,
	potato: /ahjukart|baked potato|jacket potato/,
	pot: /pud[er]|hautis|ühepaja|karri|guljaš|bigos|stew|porridge|curry|chili|stove/,
	pan: /prae|wok|panni|fried|fry\b/,
	roast: /kana|liha|praad|ribi|siga|veis|part\b|chicken|meat|roast|steak|pork|beef|lamb|duck|oven/
};
export type Dish = keyof typeof DISHES;

const found = <K extends string>(rules: Record<K, RegExp>, text: string) =>
	(Object.keys(rules) as K[]).filter((name) => rules[name].test(text.toLowerCase()));

export function drawingOf(title: string, tags: string[] = []): { dish: Dish; bits: Bit[] } {
	return {
		dish: found(DISHES, title)[0] ?? found(DISHES, tags.join(' '))[0] ?? 'plate',
		bits: found(BITS, title).slice(0, 3)
	};
}

/** The label's ink, always the same for one recipe. Orange is not one of them: it is for what
 *  stands out (the open tab, pots on a dark label), and a whole label of it shouts. */
const INKS = ['navy', 'cream', 'mist'] as const;
export const inkOf = (id: number) => INKS[id % INKS.length];
