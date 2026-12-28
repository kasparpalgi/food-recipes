> Run with: Opus 5.6 / xhigh
> Machine: dell

# Amounts

## Original Requirement

[NEVER REMOVE]

Make it possible to pick one ingreditent and enter it's amount you have and then others are calculated accordingly. Eg. recipe has 500g minced meat but I enter 400g then all other components' amounts change accordingly.

Also, when importing from link then see if it's imperial or metric and if imperial then change to metric.

All recipes translated to Estonian shall be by default publicly also displayed in Estonian unless from menu English is picked. Import any languuage will translate to Estonian and English.

_From Kanban card `fe3247d1-7b72-488f-97e2-5d2ce743fed2`, moved to the agent list._

_GitHub issue #43 — end the commit subject with `(#43)`._

## Results

**Summary**

1. **Your own amount.** On a recipe, tap any ingredient's amount and type what you have ("400", "0,25 kg"):
   all the others, the amounts in brackets and the servings follow, and "Nagu retseptis" goes back. The
   shopping list and the week get the same amounts. It works logged out and for recipes without servings too.
2. **Import in metric.** A page in cups, ounces, pounds, inches or °F is changed to metric when imported, and
   the form says so. If the page gives both, its own metric figure is used ("1 1/4 cups sugar (250 g)" →
   "250 g sugar"). Spoons stay. A metric page is not changed.
3. **Estonian by default, for everyone.** Logged-out visitors get the Estonian translation unless they pick
   English from the menu, which is now on the recipe page too. The landing page's recipe, the page title and
   description for search engines and the sitemap are in Estonian as well.
4. **Any language into Estonian and English.** When a logged-in user opens a recipe, both translations are made
   if missing, one after the other. The AI allows 3 questions a minute, so the second takes a little longer.
5. **Recipes already on the site.** All 135 now have Estonian (18 were missing). English: see Verification.

**Files changed**
- Created: `src/lib/{Amount,Servings}.svelte`, `worker/{metric,lang-of}.ts` and their specs
- Modified: `src/lib/{amounts,cost,et,plan,recipes,shopping,translation}.ts`,
  `src/lib/{Ingredients,DayDish,Landing}.svelte`, `src/routes/recipes/{[id],new}/+page.svelte`,
  `worker/{daily,import,index,ingredients,plan,prices,public,recipes,shopping,translate,translations}.ts`,
  specs, `README.md`, `package.json`, `package-lock.json` (0.31.0 → 0.32.0). No migration.
- Live data: 18 Estonian translations added; the AI-made Estonian of recipes 30, 36, 77, 83, 105 and 111 made
  again because of wrong units or foods, and single wrong words or amounts corrected in 36, 57, 62, 69, 77, 83
  and 105. The recipes themselves were not changed.

**Verification**
- `npm run check` 0 errors, eslint and prettier clean, build OK, all 219 tests passed.
- The converter was run over all live recipes and 4 real pages.
- Real AI: German, Finnish and US pages imported and translated into both languages.
- Headless Chrome at 1280 and 375 px on a local Worker: amounts, shopping list, week, import. Nothing overflows.
- Deployed (Worker version `e0f2c3d7-9e13-4891-9506-3bfd7b3a3a00`). On https://retsept.ezysmart.ee, logged out:
  Estonian first, 450 → 400 g scales the rest, English from the menu. The logged-in pages were not tried live:
  no account there.
- English for the recipes already on the site: being made at the time of writing, about 45 min for all.

**Deviations** — The AI sometimes picks a wrong word for a food: lingonberry came out as "jõhvikas", nutmeg once
as "jahu". Amounts and known units are worked out by the code, so they are safe, but food names in new
translations are worth a glance. Saving a recipe makes its translations again.
