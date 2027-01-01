> Run with: Sonnet 5.5 / medium

# "What to cook?" misses recipes written in English

Found while doing `044-suggestions` (#44), not asked for.

## Requirement

`/suggest` (Pantry → "What to cook?") should see that a recipe uses the "hakkliha" at home when its
ingredient is written "ground beef".

- `loadDishes` in `worker/stock.ts` reads only the ingredient as it was typed and looks it up in
  `src/lib/food-names.ts`. "80/20 ground beef" or "beef mince" is not in there, and "veisehakkliha"
  is another food than "hakkliha". On 1 January 2027, with hakkliha to use up, it found one recipe
  (Frikadellisupp) of the 21 with minced meat.
- Search had the same gap and was fixed in 044 by also looking in the kept translations
  (`worker/list-query.ts`, `formsOf` in `src/lib/food-names.ts`). The same source, `translations.body` → `ingredients[].food`, can serve here.
- "Quick" in the wish let a 40-minute dish through. `minutes` is already sent with each recipe, so the
  prompt can say that quick means 30 minutes, as the one in `worker/ideas.ts` does.
- Its sentences are written straight in Estonian by K3 and now and then hold an odd word ("Armimallne").
  `worker/ideas.ts` solved that by choosing in English with the small model (`quick` in `askKimi`) and
  translating after.

## Acceptance criteria

- [ ] With only "hakkliha" picked to use up, the ranked recipes include Quesadilla, Hakkebøf and Spaghetti Bolognese
- [ ] With the wish "valmib kiiresti", nothing over 30 minutes is suggested
- [ ] A test covers a recipe whose own ingredient is English and whose kept translation is Estonian

_GitHub issue #45 — end the commit subject with `(#45)`._
