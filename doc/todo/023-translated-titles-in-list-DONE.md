> Run with: Sonnet 5 / medium

# Translated titles in the recipe list, and category chips

## Original Requirement

[NEVER REMOVE]

Follow-up from `020-recipes-in-both-languages`:

> Make all possible to have either Estonian or English (default Estonian. Multilang.

`020` translates a recipe when it is opened, keeps it in `translations`, and shows the
shopping list and pantry by the app's language. Still in the language they were written in:

- recipe titles on the list page (and the week plan, suggestions), even once a translation is kept;
- the category chips above the list (the filter must keep using the original name).

## Implementation Plan

1. List query: `LEFT JOIN translations` for the app's language and show its title when there is one.
2. Category chips: show a kept translated name, filter by the original.
3. Maybe: translate in the background after a recipe is saved, so even the first opening is instant. Kimi allows one call at a time, so a queue would be needed.

_GitHub issue #23 — end the commit subject with `(#23)`._

_From Kanban card `df7c7bfe-661a-4f53-b03c-386d4d9fdbf6`, moved to the agent list._

## Results

**Summary** — The recipe list, best-of-each cards and category chips now show a kept
translation when there is one, without ever triggering a new one. `listQuery` left-joins
`translations` for the app's language and shows the translated `title`, keeping `category`
as the original (so filtering and grouping still work) while adding `category_name`, the
translated label. `/api/categories` now returns `{ name, label }` pairs: `name` is the
original to filter by, `label` a kept translation when any of its recipes has one, else
the same as `name`. The chips (`Categories.svelte`) and the best-of-each headings
(`BestOfEach.svelte`/`best.ts`) show `label`/`category_name` but still filter and pick by
`name`/`category`.

**Files changed**
- Modified: `worker/list-query.ts`, `worker/recipes.ts`, `worker/ai-fill.ts` (its own use of
  `categories()` updated to the new signature and shape)
- Modified: `src/lib/recipes.ts` (new `Category` type, `category_name` on `ListedRecipe`),
  `src/lib/best.ts`, `src/lib/BestOfEach.svelte`, `src/lib/Categories.svelte`,
  `src/lib/RecipeForm.svelte`, `src/lib/LabelPreview.svelte`, `src/routes/+page.svelte`
- Modified: `worker/list-query.spec.ts`, `worker/recipes.spec.ts`, `worker/translations.spec.ts`
  (new test: a kept translation shows in the list and the category chips, and is not made
  by listing alone)
- `package.json`: 0.14.0 → 0.15.0 (feature)

**Verification**
- `npx vitest run`: 25 files, 138 tests passed.
- `npm run check` (svelte-check + worker `tsc`): 0 errors.
- `npm run lint` (prettier --check + eslint): clean.
- Caught and fixed a real regression along the way: `worker/ai-fill.ts` called the old
  `categories(db, home)` signature, which without the new `lang` argument made every
  AI-fill request fail (502) — covered by the existing `ai-fill.spec.ts` suite.

**Acceptance criteria** — not listed in this file (older task, no `## Acceptance criteria`
section); covered instead by the implementation plan's three numbered steps, items 1 and 2
done, item 3 ("maybe") intentionally skipped:
1. List query LEFT JOINs translations for the app's language and shows the kept title — done.
2. Category chips show a kept translated name and filter by the original — done.
3. Background translation after save ("Maybe") — skipped: it was marked optional, needs a
   translation queue (Kimi allows one call at a time), and is bigger than this slice. Left
   as a follow-up idea, not filed separately since the parent issue already describes it.

**Deviations** — None from the plan. The `ai-fill.ts` fix was not in the original plan but
was required: it was the only other caller of `categories()`, and its old call broke once
that function's signature changed.
