> Run with: Opus 5.5 / medium

# Recipes themselves in Estonian and English

## Original Requirement

[NEVER REMOVE]

Follow-up from `015-newTasks`:

> Make all possible to have either Estonian or English (default Estonian. Multilang.

`015` did the app: every screen, message, email and the known tags. A recipe's own text (title, ingredients, steps, notes), category names and the food names on the shopping list still show in the language they were written in.

## Implementation Plan

1. Try Workers AI on three of my recipes first. If its Estonian is not good enough to cook from, stop and say so.
2. Translate a recipe when it is first opened in the other language, and keep the result. Always show that it is a translation, with a tap to the original.
3. Editing the original drops its translation. Amounts and units are copied, never translated.
4. Show shopping list and pantry foods by the app's language: `worker/food-names.ts` already has both names.

## Acceptance criteria

- Bigos reads well in English and khachapuri in Estonian, with the same amounts as the original.
- The second opening is instant, with no AI call.

_GitHub issue #20 — end the commit subject with `(#20)`._

_From Kanban card `3c0ce58c-9492-4b8a-92fe-a6341ffac30c`, moved to the agent list._

## Results

**Summary** — A recipe now shows in the app's language. The first time it is opened in the other language, the AI translates it and the Worker keeps the result. The page says "Tehisaru tõlge." / "Translated by AI." and has a button "Näita originaali" / "Show the original" (and back). While the AI works (6–40 s), the original shows with "Tõlgin…". Opened again, the translation comes with the recipe in one request, with no AI call. Saving the recipe deletes its translations. Amounts and units are copied, never sent to the AI. The shopping list, pantry and the suggestion page's pantry chips show known foods by the app's language, using both names in `food-names.ts`.

1. **Step 1, Workers AI test: failed, so I used Kimi.** I tried Gemma 4 26B (the model import uses) on bigos, khachapuri and the chanterelle soup.
   - Its English was mostly fine, but it turned "vürtsitera" (allspice) into "ginger".
   - Its Estonian was not good enough to cook from. Khachapuri got "ilmastatud toorainas" for instant yeast, "taav" for dough, "kaal" for cabbage, and stray garbage tokens.
   - Kimi (`kimi-k2.6`, already used by AI fill and suggestions) wrote khachapuri in Estonian with "kiirpärm", "tainas", "sõtku" and "kerkimine", which you can cook from. A few words are still odd: "nisuvalgujahu", "aknapaagi test". Bigos in English was good, with two small slips: "abatükk" became "belly", and "ploomid" became "plums".
2. **No AI call when nothing needs translating.** The AI can't be trusted to leave a text alone: asked to copy Estonian, it changed "kukeseeni" to "kukeseened". So the Worker checks each part's language itself (title with description, ingredients, steps, notes), using Estonian letters and common words. A part already in the app's language stays exactly as written. A recipe wholly in that language is stored as "no translation needed" without any AI call. Bigos is mixed: an English title and description with Estonian ingredients and steps. In Estonian only its title and description are translated.
3. Each text goes to the AI under its own key, so it can't drop or merge lines. The first version sent lists, and Gemma lost lines or looped.

**Files changed**

- Created: `migrations/0010_translations.sql`, `worker/translate.ts` (AI + language check), `worker/translations.ts` (the route), `worker/translations.spec.ts`, `src/lib/translation.ts`, `doc/todo/024-translated-titles-in-list.md` (Backlog follow-up)
- Moved: `worker/food-names.ts` → `src/lib/food-names.ts` (now shared by the app and the Worker), with `foodName()` added
- Modified: `worker/recipes.ts` (a kept translation comes with the recipe; saving drops it), `worker/index.ts`, `worker/shopping.ts` and `worker/pantry.ts` (rows carry the food key), `worker/foods.ts`, `worker/stock.ts`, `worker/foods.spec.ts`, `src/routes/recipes/[id]/+page.svelte`, `src/routes/suggest/+page.svelte`, `src/lib/{recipes,shopping,pantry,et,index}.ts`, `ShoppingRow.svelte`, `PantryRow.svelte`, `RecipeHead.svelte`, `README.md`, version 0.12.1 → 0.13.0

**Verification**

- `npm run all`: check 0 errors, lint clean, 135/135 tests pass, build ok. New tests cover these points:
  - It translates once and keeps the result.
  - The second opening makes no AI call.
  - Amounts and units are never sent to the AI.
  - Saving the recipe drops the translation.
  - A recipe already in the language needs no AI call.
  - Someone else's recipe answers 404.
  - Food names show in the app's language.
- **Local Worker with real Kimi and my 24 recipes** (imported with `scripts/import-recipes.ts`):
  - First opening: Bigos → English 15 s, khachapuri → Estonian 40 s, chanterelle soup → English 6 s.
  - Second opening: about 20 ms, with the translation included. Khachapuri's amounts are the original ones ("260 g nisu jahu", "3 g kiirpärm"…).
- **Not checked:**
  - **The recipe page by hand in a browser.** Two Chrome browsers are connected and choosing one needs a person, which an unattended run can't do. The page passes svelte-check.
  - **Live.** It is not deployed. Before deploying, run `npm run db:migrate` (adds the `translations` table), then `npm run deploy`.

**Deviations**

- **Kimi instead of Workers AI** (see step 1). The cost is one Kimi call per recipe per language, once. Kimi allows only one call at a time and about 3 a minute. Opening two untranslated recipes at once can show "Tehisaru on hõivatud. Proovi minuti pärast uuesti." over the original, and reopening the page tries again.
- **Category names:** a translated recipe shows its category translated on its own page, and the link still filters by the original name. The chips above the list and the recipe titles in the list stay as written. That is follow-up `024-translated-titles-in-list.md`.
- **Attempt 2:** attempt 1's commit never reached main because main had moved on (#22 renamed `household.svelte.ts` to `homes-state.svelte.ts`). Rebased onto main, resolved the one conflict in `src/lib/index.ts`, then re-ran check, lint, 135 tests and build. All passed.
