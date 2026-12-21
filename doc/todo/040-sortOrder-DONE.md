> Run with: Opus 5.5 / medium

# Sort order

## Original Requirement

[NEVER REMOVE]

What is the current sort order? Display different every time I open and have different options eg. latest added in the top, rating, random, what else could be useful?

_From Kanban card `68d80750-44c0-454f-b927-1c22a0fe5285`, moved to the agent list._

_GitHub issue #40 — end the commit subject with `(#40)`._

## Results

**Summary** — Before this change the list was always A–Z by title (`ORDER BY title` in
`worker/list-query.ts`). The list now opens in a **random** order: a new one each time the app
opens, which stays the same while you filter, open a recipe and come back. A sort picker sits
next to "All recipes / Best of each" and offers: Random, Newest (latest added first), Best
rated (your stars, or the home's average when "rated" is not "mine"), Quickest (prep + cook),
Longest not made (never made first; hidden when logged out), A–Z. Recipes with missing values go
last, and ties stay A–Z. A choice other than Random goes in the URL (`?sort=new`), so it can be
bookmarked. Sorting happens in the browser on the list the Worker already sends (all of it, with
no paging), so the Worker and the SQL are unchanged and changing the order loads nothing new.
The picker is hidden in "Best of each", because that view is grouped by category.

**Files changed**
- created `src/lib/sort.ts`, `src/lib/sort.spec.ts`, `src/lib/SortPick.svelte`
- modified `src/routes/RecipeList.svelte`, `src/lib/index.ts`, `src/lib/et.ts` (Estonian labels), `package.json` (0.30.0)

**Verification** — `npm run check` 0 errors, 0 warnings; `npm run lint` clean; `npm test` 38 files / 197 tests passed (with new `sort.spec.ts`); `npm run build` OK. Not tested by hand in a browser.

**Deviations** — The order you last picked is not remembered between visits: each visit opens
in Random, as asked ("different every time I open"). If you want the last pick kept, that's a
small follow-up using localStorage.
