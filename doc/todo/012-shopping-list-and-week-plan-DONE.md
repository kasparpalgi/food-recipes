> Run with: Opus 5.5 / medium
> Machine: mac

# Shopping list and week plan

## Original Requirement

[NEVER REMOVE]

> Run with: Sonnet 5.5 / medium

# Shopping list and week plan

## Original Requirement

\[NEVER REMOVE\]

From `008-see001AndBuild`:

> Simple email/password auth and plan next few steps so we have basic recipes app like [mealie.io](http://mealie.io)

Depends on: `009-recipes-crud-and-import-mine`.

## Implementation Plan

1. Shopping list: items with a tick box, add by hand, "add ingredients" from a recipe (scaled to servings, same food merged).
2. Week plan: put recipes on days; "add the week to the list".
3. Later, the pantry (`003`) takes out what is at home.

## Acceptance criteria

- Two recipes with onion give one "onion" line with the sum.
- Ticked items move to the bottom and a "clear ticked" button removes them.
- The list works on the phone in the shop with one hand.

## Verification

Unit test for merging ingredients; one real shop run on a phone.

*GitHub issue #12 — end the commit subject with* `(#12)`*.*

_From Kanban card `7d41a834-41ee-412b-be7f-07114eda3e10`, moved to the agent list._

_GitHub issue #12 — end the commit subject with `(#12)`._

## Results

**Summary** — The shopping list and week plan are live at https://food-recipes.food-1bb.workers.dev. A bar at the bottom of the screen switches between Recipes, Week and Shopping.

- **Shopping list:** tap anywhere on a row to tick it. Ticked rows move to the bottom, and "Clear ticked" removes them. The field for adding by hand, the clear button and the tabs are all at the bottom, within thumb reach.
- **Same food, one line:** "2–3 sibulat", "1 keskmine sibul" and "1 small onion" become "sibul 4–5". Units add up too (500 g + 1 kg = 1,5 kg). Units that can't be added stay side by side ("2 sl + 50 g"), and "Soola" with no amount shows as "+ some".
- **From a recipe:** under the ingredients, "Add to shopping list" uses the servings you picked, and "Plan for…" puts the dish on one of the next seven days.
- **Week:** pick a dish for any day, then "Add the week to the list". Each planned dish is added once, so pressing it again later adds only new dishes. Days already gone are skipped.
- **Bad signal in the shop:** ticks show at once and are sent again every few seconds until they get through, as long as the app stays open.

**Files changed**

- Created:
  - Database: `migrations/0005_shopping_plan.sql`
  - Worker: `worker/shopping.ts`, `worker/plan.ts`, `worker/foods.ts` (merging), `worker/food-names.ts` (word forms of common foods)
  - App: `src/lib/amounts.ts` (scaling, moved from `recipes.ts`, and summing), `src/lib/plan.ts`, `src/lib/shopping.ts`, `src/lib/PlanAndShop.svelte`, `src/lib/Tabs.svelte`, `src/routes/week/+page.svelte`, `src/routes/shopping/+page.svelte`
  - Tests: `worker/foods.spec.ts`, `worker/shopping.spec.ts`, `worker/test-api.ts` (shared test setup), `src/lib/amounts.spec.ts`, `src/lib/plan.spec.ts`
- Modified: `worker/index.ts`, `worker/cooking.ts`, `worker/ingredients.ts` (küüs/küünt is now a unit), `worker/recipes.spec.ts`, `src/lib/recipes.ts`, `src/lib/recipes.spec.ts`, `src/lib/index.ts`, `src/routes/+layout.svelte`, `src/routes/recipes/[id]/+page.svelte`, `package.json` and `package-lock.json` (0.5.0 → 0.6.0)

**Verification**

- `npm run all`: check 0 errors, lint clean, 68/68 tests pass, build ok. The tests cover merging, summing, scaling, adding the week only once, and keeping other accounts out.
- **Phone-size Chrome, local, with the 24 recipes:** added Bigos for 9 servings, planned three dishes, added the week, ticked, cleared, and added "2 sibulat" by hand.
- **Lost connection, same browser:** ticks made without a connection arrived after it came back, also after switching to Week.
- **Live:** migration applied and deployed. With a throwaway account, since deleted, I checked adding and merging recipes, planning, adding the week, ticking and clearing. Right after the deploy some calls still reached the old version and gave "Not found"; a full second run passed.
- **Not checked:** the real shop run on a phone, which is yours to do, and the Tauri window.

**Deviations and things to know**

- **Merging uses a word list** of about 85 common foods in Estonian and English. A food that is not in it merges only with the same wording. Add missing ones to `worker/food-names.ts`.
- "Võid või õli" and other either-or lines stay as they are, because the app can't know which you will buy.
- Water is left off the list. Recipe notes in brackets are left off too.
- Adding a food that is already ticked starts it again from zero, as the ticked one is in the basket.
- Pressing "Add to shopping list" on a recipe twice adds it twice. Adding a recipe there and also through the week counts it twice as well.
- Taking a dish off the week does not take its ingredients off the list.
- Only open the list while you have signal: the app can't start without a connection.
