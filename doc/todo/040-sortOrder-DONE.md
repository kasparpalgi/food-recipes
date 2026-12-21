> Run with: Opus 5.5 / medium

# Sort order

## Original Requirement

[NEVER REMOVE]

What is the current sort order? Display different every time I open and have different options eg. latest added in the top, rating, random, what else could be useful?

_From Kanban card `68d80750-44c0-454f-b927-1c22a0fe5285`, moved to the agent list._

_GitHub issue #40 — end the commit subject with `(#40)`._

## Results

**Summary** — Until now the list was always A–Z by title. Now it is in a random order that is
drawn anew each time the app is opened or reloaded, and there is an "Order" menu above the list:

- **Random** (default): stays put while you filter and when you come back from a recipe.
- **Newest first**: latest added on top.
- **Best rated**: your stars, or the average when the filter "Whose stars" is not on "Mine"
  (logged out: always the average). Unrated last.
- **Quickest**: prep + cook time; recipes without times last.
- **Not made for longest**: never made first, then the longest ago. Not shown logged out.
- **A–Z**: as before.

The choice is kept in the address with the filters (`?sort=newest`), so it can be bookmarked. It is
not remembered: opening the app afresh gives random again. "Best of each" keeps its categories in
alphabetical order and hides the menu; when recipes tie for best, the random order picks which shows.

**Files changed**
- Created: `src/lib/sort.ts`, `src/lib/sort.spec.ts`, `src/lib/SortPick.svelte`
- Modified: `src/lib/{filters,filters.spec,best,et,index}.ts`, `src/routes/RecipeList.svelte`,
  `README.md`, `package.json`, `package-lock.json` (0.29.1 → 0.30.0)

**Verification**
- `npm run check`: 0 errors. `npm run lint`: clean. `npm test`: 38 files, 196 tests passed.
  `npm run build`: OK
- Headless Chromium against a local Worker with 8 made-up recipes: two openings gave two different
  orders, Back kept the order, all the other orders were right, and nothing overflows at 375 px.
- Seen on the way, also in the version before this change: pressing Back while a recipe is still
  opening logs "navigation aborted" in the console. The list still shows. Left as it is.

**Deviations** — None. No migration and no Worker change; the sorting is done in the app.
Deployed 2026-12-21 and checked on https://retsept.ezysmart.ee.
