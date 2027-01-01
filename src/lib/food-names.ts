// Shared by the app and the Worker.
// The forms a food takes in recipes, so "2 sibulat" and "1 onion" become one line.
// Estonian forms | English forms. The first one on each side is the name shown on the list;
// the first of all is the food's key. A food not here still merges with its exact self.
import type { Lang } from './i18n';

const FORMS = `
sibul, sibulat, sibulaid | onion, onions, yellow onion, yellow or white onion, white onion
punane sibul, punast sibulat | red onion, red onions
roheline sibul, rohelist sibulat | spring onion, spring onions, green onions, scallions
šalottsibul, šalottsibulat | shallot, shallots
küüslauk, küüslauku | garlic
porrulauk, porrulauku, porru | leek, leeks
murulauk, murulauku | chives
kartulid, kartul, kartulit, kartuleid | potatoes, potato
porgand, porgandit, porgandid, porgandeid | carrot, carrots
peakapsas, peakapsast, kapsas, kapsast | cabbage, cabbages
hapukapsas, hapukapsast | sauerkraut
lehtkapsas, lehtkapsast | kale
tomat, tomatit, tomatid, tomateid | tomato, tomatoes
kurk, kurki, kurgid, kurke | cucumber, cucumbers
paprika, paprikat, paprikad, paprikaid | bell pepper, bell peppers
tšilli, tšillit | chilli, chili
seller, sellerit | celery
spinat, spinatit | spinach
sidrun, sidrunit | lemon, lemons
sidrunimahl, sidrunimahla | lemon juice
õun, õuna, õunad, õunu | apple, apples
kukeseened, kukeseeni | chanterelles
šampinjonid, šampinjone | mushrooms, button mushrooms
muna, munad, mune | egg, eggs
piim, piima | milk
või, võid | butter, unsalted butter
koor, koort | cream
vahukoor, vahukoort, rõõsk koor, rõõska koort | whipping cream, heavy cream, double cream
kohvikoor, kohvikoort
hapukoor, hapukoort | sour cream
toorjuust, toorjuustu | cream cheese
riivjuust, riivjuustu | grated cheese
juust, juustu | cheese
parmesan, parmesani juust, parmesani juustu | parmesan, parmesan cheese
feta, fetat | feta, feta cheese
mozzarella, mozzarellat | mozzarella
kodujuust, kodujuustu | cottage cheese
jogurt, jogurtit | yoghurt, yogurt
jahu, nisujahu | flour, all-purpose flour, plain flour
suhkur, suhkrut | sugar, granulated sugar
pruun suhkur, pruuni suhkrut | brown sugar
sool, soola | salt, fine salt
meresool, meresoola | sea salt
must pipar, musta pipart, pipar, pipart | black pepper, pepper
vürtspipar, vürtspipart, nelkpipar, nelkpipart | allspice
pärm, pärmi | yeast
küpsetuspulber, küpsetuspulbrit | baking powder
mesi, mett | honey
õli, toiduõli | oil, vegetable oil
oliiviõli | olive oil
äädikas, äädikat | vinegar
sinep, sinepit | mustard
sojakaste, sojakastet | soy sauce
tomatipasta, tomatipastat | tomato paste, tomato purée
riis, riisi | rice, white rice
pasta, pastat, makaronid, makarone | pasta
riivsai, riivsaia | breadcrumbs
sai, saia, röstsai, röstsaia | bread
hakkliha | minced meat, mince
seahakkliha | ground pork, minced pork, pork mince
veisehakkliha | ground beef, minced beef, beef mince
kanafilee, kanafileed | chicken breast, chicken breasts
sealiha | pork
veiseliha | beef
lõhe, lõhet | salmon
peekon, peekonit | bacon
till, tilli | dill
petersell, peterselli | parsley
tüümian, tüümiani | thyme
rosmariin, rosmariini | rosemary
koriander, koriandrit | coriander, cilantro
basiilik, basiilikut | basil
loorberileht, loorberilehte, loorberilehed, loorberilehti | bay leaf, bay leaves
kaneel, kaneeli | cinnamon
köömned, köömneid | caraway seeds, caraway
vesi, vett | water
`;

export type Food = { key: string; name: string };

export const FOODS = new Map<string, Food>();
const NAMES = new Map<string, Record<Lang, string>>();
const SIDES = new Map<string, string[]>();
for (const line of FORMS.trim().split('\n')) {
	const sides = line.split(' | ').map((side) => side.split(', '));
	NAMES.set(sides[0][0], { et: sides[0][0], en: sides[1]?.[0] ?? sides[0][0] });
	for (const side of sides)
		for (const form of side)
			if (!FOODS.has(form)) {
				FOODS.set(form, { key: sides[0][0], name: side[0] });
				SIDES.set(form, side);
			}
}

/** Every way to write a known food in the language it is given in: "mesi" is also "mett". */
export const formsOf = (food: string) => SIDES.get(food) ?? [];

/** A known food by its name in that language; any other by the name it was written with. */
export const foodName = (lang: Lang, f: Food) => NAMES.get(f.key)?.[lang] ?? f.name;
