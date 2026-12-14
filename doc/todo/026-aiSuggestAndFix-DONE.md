> Run with: Opus 5.5 / xhigh
> Machine: karel

# AI suggest and fix

## Original Requirement

[NEVER REMOVE]

025 was emant to do: When importing from URL then run also AI enrich so it will get missing parts and find 1 top gourmet high rating recip URL and one Estonian and one video instruction --&gt; but I still after import click "enrich with AI" before it adds tags

Also, there shall be suggest with AI button with optional checkbox "consider my ingreditents" and then it shall suggest 10 recipes that I don 't have but possibly I'd like considering my taste and my system prompt for that from settings

_From Kanban card `092e94d0-4fc0-48b9-80d3-2da0398fd099`, moved to the agent list._

_GitHub issue #26 — end the commit subject with `(#26)`._

## Results

**Summary**

1. **Import still needed "AI fill" by hand: the fix from 025 was never on the live site.** The live
   Worker was still the 13 Dec build. 023 (translated titles), 024 (prices) and 025 (AI fill runs by
   itself after an import) were committed but never deployed, and the live database lacked
   migrations 0010 and 0011. Locally, the 025 code works: importing nami-nami.ee's "Eestipärane
   seljanka" and letting AI fill run gave tags `easy, filling, stove, freezes well`, category "Supp",
   times, servings, a top-rated link and a video in about 28 s. **Now deployed** (migrations 0010 and
   0011 applied, Worker version `0261fed5-d5f8-40cc-aa42-bab8a1e022e8`). AI fill also accepts a tag the
   AI writes in Estonian or with a capital letter ("Lihtne" is `easy`); before, such a tag was dropped.
2. **Suggest with AI**, on the New recipe page under "Import from a link": a **Consider my ingredients**
   checkbox and a **Suggest with AI** button. One Kimi call, no web search, gives **10 dishes you have
   no recipe for yet**. It uses your taste text, your recipes (to learn from the ones you rate higher
   and cook more often, and so as not to repeat them), today's date for the season and, with the
   checkbox, your pantry, with the foods that expire soonest first. Each dish has a name and one line
   on what it is and why it fits. **Add** puts the name in the form below and scrolls there. AI fill
   then fills in the whole recipe from the web: ingredients, steps, times, category, tags, picture
   and the top-rated, Estonian and video links. Nothing is saved until you press Save. A dish with
   the same name as one of your recipes is dropped, even if the AI suggests it.
3. **The taste text ("system prompt") is in Account settings now**, in an "AI suggestions" panel.
   It's the same text as on "What to cook?", which now uses the same box. "Change my taste" in the
   suggest panel links there.

Real Kimi, local, with your 24 recipes: 10 ideas in 9–18 s. In Estonian: tšahohbili, ratatouille,
pappa al pomodoro, khinkali with cheese, spanakopita, Cullen skink and others. With the pantry
(hakkliha, kartulid, kukeseened, porgand, vahukoor): hachis parmentier, gnocchi in chanterelle cream,
chanterelle and carrot risotto, clapshot and others. In the browser, "Add" on the first idea filled
in the whole recipe in 28 s.

**Files changed**
- Created: `worker/ideas.ts` (POST `/api/ideas`), `worker/ideas.spec.ts`, `src/lib/Ideas.svelte`,
  `src/lib/Taste.svelte`
- Modified: `worker/index.ts` (route), `worker/ai-fill.ts` + `worker/ai-fill.spec.ts` (tags through
  `tagKey`), `src/lib/suggest.ts` (`ideas()`), `src/lib/index.ts`, `src/lib/et.ts` (Estonian texts),
  `src/routes/recipes/new/+page.svelte` (panel, Add → form), `src/routes/account/+page.svelte` (taste
  panel), `src/routes/suggest/+page.svelte` (uses `Taste`), `README.md`, `package.json` 0.17.0 → 0.18.0

**Verification**
- `npm run all`: svelte-check 0 errors, lint clean, 28 files / 150 tests passed, build done
- `worker/ideas.spec.ts`: sends taste, recipes with stars and times cooked, and the pantry only when
  asked; drops dishes I have, repeats and blanks, keeps 10; 401 without login, 502 and 429 when Kimi fails
- Real Kimi and Workers AI against `wrangler dev` with a local D1 (import + AI fill, ideas with and
  without the pantry, in Estonian and English)
- Headless Chrome at 1280 and 390 px: New recipe page, ideas list, Add → form filled in, Account taste panel
- Live: `npm run db:migrate` (0010, 0011 ✅), `npm run deploy` OK, `/api/health` OK, the live page
  serves the new build (`start.C3GdHKz3.js`), `/api/ideas` answers 401 without a login.
  Not tried live with a login: I have no account there.

**Deviations**
- The button is on the New recipe page, not the recipe list, because each idea ends up in that form.
- Ideas have no link of their own: searching the web for 10 dishes would take 10 searches, and Kimi
  allows only one call at a time. AI fill searches for the dish once you pick it.
- The taste text stays on "What to cook?" too; both places edit the same text.

## Added during the run

> I just added to buy list recipe but it added also items I have eg. suur seakoot
> koorimata sibul - I have just 'sibul' but it shall understand
> must pipar
> loorberileht
> sool

**Summary** — The recipe was "Kodune lihasült". Recipes put on the shopping list skip only the pantry
foods marked "always at home". Yours were sibul, must pipar, sool, porgand and "loorberi leht". Porgand
was skipped. What went wrong:
- **koorimata sibul**: "koorimata" was not a word to ignore. Now these words are ignored: koorimata,
  kooritud, hakitud, tükeldatud, jahvatatud, kuivatatud, külmutatud, terve, and peeled, unpeeled,
  chopped, dried, frozen, ground and whole in English. A known form still wins, so "ground beef"
  stays minced beef.
- **loorberileht**: the pantry has "loorberi leht", with a space. Spaces inside a name no longer
  matter. Pantry foods saved earlier are matched by their name again, so this row works without
  editing it.
- **suur seakoot**: a food the app doesn't know now loses its size word too, so it matches a pantry
  "seakoot". There is no seakoot in your pantry, so it still goes on the list.
- **must pipar, sool**: the old code skips them too when they are "always" (shown by a test with the
  same lines). They were most likely marked "always", or put in the pantry, after the recipe went
  on the list.
- "What to cook?" now matches the pantry the same way.

The five rows are still on your live shopping list: I did not change your data.

**Files changed** — `worker/foods.ts` (`foodOf`, more words to ignore, spaces), `worker/pantry.ts`
(`alwaysHave` by name too), `worker/stock.ts`, `worker/foods.spec.ts`, `worker/pantry.spec.ts`,
`package.json` 0.18.1

**Verification** — `npm run all`: 0 errors, lint clean, 152 tests passed, build done. The two new
tests fail on the old code. Deployed, Worker version `9ce84e7d-628a-459a-b003-886ab47d5ec3`,
`/api/health` OK.

## Added during the run: metric on translation

> Aha when AI translates then also convert to metric all the ingredidents

**Summary** — A translated recipe now has its ingredients in metric. The code converts, not the AI:
cups, pints, quarts and fl oz become ml, and pounds, ounces and sticks become g or kg, rounded to
two digits (1 lb is 450 g, 1 cup is 240 ml). Left to itself, the AI got "1 cup chopped onion" as
"1 spl" and "½ cup flour" as "60 ml". The AI now gets the amounts already in metric and translates
only the words: unit (tablespoons is spl), food and note. It can no longer change a metric unit. It
also gets the app's own names for the foods it knows, so heavy cream is vahukoor and allspice is
vürtspipar. Steps get °C, cm and ml from the AI, as before (350 °F → 175 °C, 9 inches → 23 cm). Your
recipe, as you see it in its own language, is unchanged.
- Many imported US recipes were saved with the unit inside the food: amount "1", food "pound ground
  pork". Translation splits such lines again. The parser now handles them on import too: "1 1/2"
  (it used to read 1 and 1/2 as two numbers, also when scaling and summing), spelled-out units
  (tablespoons, pound, ounces, stick and others) and the invisible zero-width spaces some pages put
  in words.
- The 3 translations kept on live were deleted (migration 0012), so each is made again in metric the
  next time it is opened.
- Added allspice (vürtspipar, nelkpipar) and ground pork (seahakkliha) to the food names.

Real Kimi with your "Best Classic Shepherd's Pie" and "Swedish Meatball" recipes into Estonian:
1 lb → 450 g, 1 1/2–2 lb potatoes → 680–910 g, 1 pound ground pork → 450 g, 4 cups stock → 960 ml,
tablespoons → spl, "Lingonberry jam" → pohlamoos, 350 °F → 200 °C in the steps (as the page said).
Still left: dry foods in cups come out as ml (½ cup flour is 120 ml, not 60 g). That is fine with
Estonian dl measuring, but butter in ml reads oddly. Grams would need a weight table for each food.
In one of two runs the AI still wrote "nelk" for allspice. Allspice is in the food names now, so it
gets the right word.

**Files changed** — `src/lib/amounts.ts` (`toMetric`, "1 1/2"), `worker/translate.ts`,
`worker/translations.ts`, `src/lib/translation.ts`, `worker/ingredients.ts`, `worker/foods.ts`
(`known` exported), `src/lib/food-names.ts`, `migrations/0012_metric_translations.sql`, tests in
`src/lib/amounts.spec.ts`, `worker/ingredients.spec.ts`, `worker/translations.spec.ts`;
`package.json` 0.18.2

**Verification** — `npm run all`: 0 errors, lint clean, 156 tests passed, build done. Live:
migration 0012 applied, deployed as Worker version `66a9f966-5040-49bf-95aa-79591f9c71db`,
`/api/health` OK.
