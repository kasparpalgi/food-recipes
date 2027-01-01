> Run with: Opus 5.6 / xhigh
> Machine: karel

# Suggestions

## Original Requirement

[NEVER REMOVE]

I have minced meat that is wheel and pork and I want to make something that gets ready quick like maximum to air all together 30 minutes. And first I tried to search my receipts containing minced meat but just typing a huckle into search gave results but not sure if all. Must be searchable by component in Estonian.

then I tried to get suggestion I wrote that I want quickly and click that consider what I have and the reason that I have means mid and it just gave me error:

Või lase tehisarul soovitada 10 rooga, mille retsepti sul veel pole, sinu maitse ja lemmikretseptide järgi. Muuda minu maitset

Oma soov või juhis seekord valmib kiiresti Arvesta sahvri toiduainetega Tehisaru ei osanud praegu midagi soovitada. Proovi hiljem uuesti.

Once done at the end, give me a list of suggestions also here in this chat.

_From Kanban card `6f85d64d-b3d5-4ace-9d13-4d2a02c74310`, moved to the agent list._

_GitHub issue #44 — end the commit subject with `(#44)`._

## Results

**Summary**

1. **The AI error.** Moonshot shut down the model the app used (`kimi-k2.6`) at the end of December, so every
   question got a 404. Suggestions, "What to cook?", AI fill and translations were all broken, and trying again
   later would not have helped. They now use `kimi-k3`. Each suggested dish also shows its time in all ("· 25 min"),
   and the AI is told that a time in your wish is the most a dish may take.
2. **Search by ingredient in Estonian.** "hakkliha" found 8 recipes; now it finds all 21 with minced meat. Recipes
   written in English were searched only in English; now their kept Estonian text is searched too, whatever language
   the app is in. Other forms of a known food count ("mesi" finds "mett", "punane sibul" finds "punast sibulat"), and
   so do capital Õ, Ä, Ö, Ü. The search box now says "Roog või koostisosa". With the filter "total 30 min" it works
   together: 5 recipes.

**Suggestions: minced meat, up to 30 minutes**

Your own recipes: Hakklihakaste 🇪🇪 (25 min), Quesadilla 🇲🇽 (25), Hakkebøf 🇩🇰 (30). Also found: Pelmeenid (8 min is
only the cooking) and Böff à la tartar (raw, so not for shop mince).

New ones, picked from the AI's answers during testing:
- Bifteki, Kreeka hakklihakotletid kartuli või salatiga, 25 min
- Köfte, Türgi hakklihakotletikesed, 25 min
- Ćevapčići, Balkani hakklihavorstikesed pannil, 25 min
- Valge ragu pastaga: hakkliha, porgand, seller, sibul, piim, 25 min
- Hakkliha-riisipann paprika ja porgandiga, 25 min
- Hakkliha-frittata kartuli ja paprikaga, 20 min
- Picadillo, hakkliha kartuli ja paprikaga ühel pannil, 30 min
- Keema matar, India vürtsikas hakkliha hernestega, 25 min
- Lihapallisupp tomatiga, 25 min
- Sloppy Joe, tomatine hakkliha saia vahel, 20 min

**Files changed**
- Modified: `worker/{kimi,ideas,list-query}.ts`, `src/lib/{Ideas,FilterBar}.svelte`,
  `src/lib/{suggest,food-names,et}.ts`, specs (`ideas`, `list-query`, `translations`), `README.md`, `package.json`,
  `package-lock.json` (0.32.0 → 0.32.1). No migration.
- Live data: one word in the AI-made Estonian of recipe 69 (Frittata): "küüslauk, hakklihaks" → "küüslauk, hakitud".
  It made the recipe look like it had minced meat.

**Verification**
- `npm run check` 0 errors, eslint and prettier clean, build OK, all 221 tests passed.
- The 21 recipes were checked against every ingredient list on the site, in both languages.
- On a local Worker with a copy of the live data and the real AI: suggestions (14–34 s), "What to cook?" (own
  recipes; its web search ran but offered none), AI fill. A translation was made with the new model outside the Worker.
- Headless Chrome, 375 and 1280 px: search gives 22 recipes (Frittata was not corrected yet), the wish with "Arvesta
  sahvri toiduainetega" ticked gives 10 dishes in 17 s, nothing overflows.
- Deployed (Worker version `6bda2e2c-e2a1-4145-b8c5-2c5c7bacbaa1`). On https://retsept.ezysmart.ee "hakkliha" gives
  21, with 30 min 5. The AI was not tried live: it needs your login.

**Deviations**
- Models compared on the real question: `kimi-k3.2-flash` is cheapest but writes broken Estonian; `kimi-k3.1-pro`
  writes best but took 44–58 s, and often over a minute. `kimi-k3` at low effort always answered in time; an odd word
  can still slip in, and with a vague wish ("valmib kiiresti") a dish may take 35–40 min.
- `kimi-k3` costs more than three times what the old model did, a few cents a question.
- English translations exist for only 11 recipes. Each missing one is made when a logged-in user opens the recipe.

## Results of a second run

Two machines ran this task at the same time. The results above are from the one that finished first, and its work
is kept. This run had built the same search and model change; those were dropped.

**Summary** — better suggestions for the wish "valmib kiiresti", the two weak spots named under Deviations above:
- The dishes are picked in English by a small model (`kimi-k3.2-flash`) and then put into Estonian by `kimi-k3`.
  Asked straight for Estonian, K3 made up dishes and words ("Kroatzbeere supp", "maised kuldnenad"). If the
  translation fails, the ideas come in English instead of an error.
- "Quick" means 30 minutes, and about half the dishes are to use the fresh meat or fish at home, as it doesn't keep.
- When Kimi refuses, the Worker's log now says why. Before, it held only "Ideas failed" and line numbers.

**Files changed** — modified: `worker/{ideas,kimi}.ts`, `worker/ideas.spec.ts`, `README.md`, `package.json`,
`package-lock.json` (0.32.1 → 0.32.2). Created: `doc/todo/045-what-to-cook-foods.md`. No migration.

**Verification**
- All 222 tests passed (one new), `tsc -p worker`, eslint and prettier clean, build OK.
- Old and new asked twice each with the wish "valmib kiiresti", the live recipes and the live pantry: dishes with
  minced meat 2–3 of 10 before, 4 of 10 after; 12–16 s before, 17–20 s after.
- On a local Worker with a copy of the live data and the real AI: 10 dishes in 15.5 s, none over 30 minutes, 2 with
  minced meat. Not tried live: it needs your login.
- Deployed (Worker version `0455c4aa-68c3-4553-906a-320831aff084`). On https://retsept.ezysmart.ee "hakkliha" gives 21,
  with 30 min 5.

**Deviations**
- Copying the live data at 18:38 locked the database for a moment: 5 requests to the live site failed.
- An odd word can still slip in, less often.

**Next** — `045-what-to-cook-foods.md` (run this next, needs nothing first): "What to cook?" on the Pantry page doesn't
see that a recipe with "ground beef" uses up your hakkliha.
