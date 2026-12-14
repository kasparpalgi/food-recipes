> Run with: Opus 5.5 / medium
> Machine: dell

# Group

## Original Requirement

[NEVER REMOVE]

Under kukeseen display best rated recipe and button "show all". Categories either display in list all or only highest rated must be able to pick.

_From Kanban card `665db31d-67e9-4fa5-bc8e-a2d303a6a978`, moved to the agent list._

_GitHub issue #21 — end the commit subject with `(#21)`._

## Results

**Summary** — The recipe list now has a toggle above the category chips: **Kõik retseptid / Parimad igast** (All recipes / Best of each). With "Best of each" on and no category chosen, every category (e.g. Kukeseened) gets a heading, its best-rated recipe and a **Näita kõiki (n)** button. That button picks the category and shows every recipe in it, and unpicking the category brings back the grouped view. "Best" goes by my stars, or by the home's average when the stars filter is set to the home. A tie goes to the first title. Recipes without a category come last under "Kategooriata". The choice is kept in the URL (`best=1`), like the other filters, so a bookmark keeps it.

**Files changed**
- created: `src/lib/best.ts`, `src/lib/best.spec.ts`, `src/lib/BestOfEach.svelte`
- modified: `src/routes/+page.svelte`, `src/lib/filters.ts` (+spec), `src/lib/recipes.ts` (`category` on listed recipes), `worker/list-query.ts` (selects `r.category`), `src/lib/LabelPreview.svelte`, `src/lib/index.ts`, `src/lib/et.ts`, `package.json` (0.14.0)

**Verification** — `npm run check` 0 errors · `npm test` 137 passed · `npm run lint` clean · `npm run build` ok. The page was not tried in a browser.

**Deviations** — None.
