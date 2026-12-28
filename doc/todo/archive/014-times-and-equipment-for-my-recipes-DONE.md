> Run with: Opus 5.5 / medium

# Add prep/cook times and equipment tags to my recipes

## Original Requirement

[NEVER REMOVE]

> Run with: Sonnet 5.5 / medium

# Add prep/cook times and equipment tags to my recipes

## Original Requirement

\[NEVER REMOVE\]

Follow-up from `010-search-filters-ratings-made-log`: the time filters skip recipes that have no times, and only 5 of my 24 imported recipes have them. Equipment tags (grill, oven, stove, air fryer, no cooking) are also missing on some.

## Implementation Plan

1. For each recipe in my account, propose prep and cook minutes and equipment tags from its steps and its file in `doc/recipes/`.
2. Show me the list to check, then save only what I approve (PUT `/api/recipes/:id`).

## Acceptance criteria

- "Prep max 15 min" and "no oven" give useful results on my real recipes.

*GitHub issue #14 — end the commit subject with* `(#14)`*.*

_From Kanban card `a39add8a-86d8-4cd9-b4ea-0d0c94864824`, moved to the agent list._

_GitHub issue #14 — end the commit subject with `(#14)`._

## Results

**Summary** — The proposals for all 24 recipes are ready, but **nothing is saved to your account yet**: you asked to check the list first. Most of the times are my guesses, because most of the files give none.

### What I need from you

1. Read the list below. To change a number, edit it in `scripts/recipe-times.json`.
2. In the `food-recipes` folder, after `git pull`, run:

   ```bash
   read -r 'EMAIL?Email: '; read -rs 'PASSWORD?Password: '; export EMAIL PASSWORD
   node scripts/set-times.ts
   ```

   It shows each change and asks. `y` saves it, `n` skips it, `a` saves it and all the rest. You can stop and run it again; recipes already saved are not asked about again.

### The list

Minutes. Prep is the work before cooking, with the mushrooms already cleaned. Overnight waits, rising and drying are not counted. Bigos and khachapuri already match, so the script skips them.

| Recipe | Prep | Cook | Equipment | Why |
| --- | --- | --- | --- | --- |
| Bigos | 30 | 180 |  | Times from your file. The night in the fridge and reheating on day 2 (45–60 min) are not counted. |
| Pasuts dolma | 45 | 45 |  | Cook from your file. Prep is a guess: loosening the leaves, mixing, rolling two cabbages. |
| Jacket potato (ahjukartul) | 5 | 80 |  | Cook from your file (the upper end). Prep: wash, prick, salt. |
| Lüle kebab | 20 | 15 |  | Both are guesses. The night in the fridge and heating the grill are not counted. |
| Khachapuri Adjaruli (Georgian cheese bread boat) | 30 | 20 |  | Times from your file. The 60 min rise is not counted. |
| Praekartul | 15 | 25 |  | Both are guesses: cut, wash in several waters, dry; fry on medium-low heat. |
| Soolakurk (värske hapukurk) | 15 | 10 | + stove | Both are guesses. The brine is boiled on the stove; the night at room temperature is not counted. |
| French/English fries | 10 | 20 |  | Both are guesses: the file gives no times. |
| Kohev ahjuküpsetatud kukeseenevorm | 20 | 45 | + stove | Guess: 10 min frying and sauce on the stove, about 35 min in the oven. |
| Koorene kukeseenesupp sulatatud juustuga | 10 | 20 |  | Guess: fry 10 min, boil and melt the cheese 10 min. |
| Soojad juustused kukeseenesaiad | 10 | 15 | + stove | Guess: fry the mushrooms on the stove, toast and melt in the oven. |
| Kiire ja toitev kukeseene-kanapasta | 10 | 20 |  | Guess: the pasta boils while the chicken and mushrooms fry. |
| Klassikaline koorene kukeseenekaste | 10 | 15 |  | Guess. Boiling the potatoes is not counted. |
| Kukeseene ja lehtkapsa frittata | 10 | 20 | − oven | Times are a guess. The step says low heat OR the oven, so it works without one; with the oven tag, "no oven" hides it. |
| Kukeseenepirukas (quiche) | 15 | 40 | + stove | Cook from your file (10 + 30 min in the oven); the mushrooms fry on the stove during the first 10. Prep is a guess for bought pastry. |
| Restoraniklassi kukeseenerisoto | 10 | 40 |  | The file gives 18–20 min for the stock and 2 min rest; the frying before that is a guess. |
| Rootsipärane kukeseeneröstsai Parmesani juustuga | 10 | 15 |  | Both are guesses. |
| Setu kartuli-tangupuder seentega | 20 | 45 |  | Guess: peel a litre of potatoes; potatoes 10 min, then the barley about 35. |
| Itaaliapärased oliiviõlis marineeritud kukeseened | 15 | 25 | + stove | The file gives 15–20 min boiling, plus toasting the spices. Drying the mushrooms is not counted. |
| Klassikaline marinaad sibula ja porgandiga | 15 | 20 | + stove | The file gives 5–7 + 10 min, plus bringing the water to the boil. |
| Soome peakoka kadakamarjadega marineeritud kukeseened | 10 | 15 | + stove | Both are guesses: the file gives no times or amounts. |
| Sidruni ja sinepiseemnetega marineeritud kukeseened | 15 | 10 | + stove | The file gives 2–3 min boiling, plus heating the marinade. |
| Kukeseen äädikamarinaadis (Vanaema klassikaline) | 15 | 20 | + stove | The file gives a couple of minutes + 10–15 min, plus bringing the water to the boil. |
| Õunasiidriäädikaga marineeritud kukeseened | 20 | 30 | + stove | Guess: 1.5 kg of mushrooms boiled until their liquid is gone. |

- **Frittata:** check this one. I suggest removing its oven tag, because it can also be finished on the stove and "no oven" would hide it.
- **"No cooking"** fits none of the 24.

**Files changed**

- Created: `scripts/recipe-times.json` (the list), `scripts/set-times.ts` (asks and saves), `scripts/api.ts` (login and API calls, moved out of `import-recipes.ts`)
- Modified: `scripts/import-recipes.ts` (uses `api.ts`), `package.json` and `package-lock.json` (0.6.0 → 0.6.1)

**Verification**

- `npm run all`: check, lint, tests and build all pass.
- The list is based on your recipes as they are in the live account now. I only read them.
- **Local Worker with the 24 recipes in a test account:** I answered `n` to one recipe, `y` to the next and `a` for the rest. The skipped one stayed as it was, and only times and tags changed in the others.
- **Your filters on that test account:**

  | Filter | Before | After |
  | --- | --- | --- |
  | Prep max 15 min | 0 | 17 |
  | Prep max 15 min, no oven | 0 | 14 |
  | Prep max 15 min, total max 30 min, no oven | 0 | 9 |

- **Not done:** the acceptance check on your real account, which needs your approval first.

**Deviations** — You approve in a script instead of in the chat, because saving through the API needs your login.

## Update 14 Dec 2026: approved, run again

Kaspar approved the list in chat: save `scripts/recipe-times.json` as it is, frittata's oven tag removed as suggested. Don't ask recipe by recipe and don't wait for his password.

- Save straight into the live D1 with the account token in `.env` (`wrangler d1 execute food-recipes --remote`), not through the API with his login. Change only `prep_min`, `cook_min` and the equipment tags, and only on his 24 recipes. Check each one against the list first; skip any that has been changed by hand since then and name it in Results.
- Before writing, export the rows you'll change, so they can be put back.
- Then check the acceptance criteria on the real data: "Prep max 15 min" and "no oven" give useful results.

## Results: 14 Dec 2026, saved

**Summary** — The approved times and equipment tags are saved in your live account for 18 of the 24 recipes. Bigos and khachapuri already matched the list. The other 4 were edited by hand after the list was made, so I skipped them, as you asked.

### Skipped: edited on 13 Dec, after the list

To use the approved values, type them in yourself in the app:

| Recipe now | Name in the list | Prep | Cook | Equipment |
| --- | --- | --- | --- | --- |
| Pasuts dolma (suvine tolmaa) | Pasuts dolma | 45 | 45 (already there) | |
| Soolakurk (värske hapukurk) | same | 15 | 10 | + stove |
| French/English fries | same | 10 | 20 | |
| Kukeseen klassikalises marinaadis sibula ja porgandiga | Klassikaline marinaad sibula ja porgandiga | 15 | 20 | + stove |

Until then, a time filter hides the ones without a time.

**Files changed**

- Created: `scripts/recipe-times-before.json` (the old times and tags of the 18 recipes, to put them back), `doc/todo/023-build-fails-on-mac.md` (Backlog)
- Modified: `package.json` and `package-lock.json` (0.12.0 → 0.12.1)
- Live D1: `prep_min` and `cook_min` in 18 recipes, "stove" added to 8, "oven" removed from the frittata

**Verification**

- I compared all 24 recipes before and after: the 18 match the list, only times and tags changed, and the other 6 are untouched.
- **Your filters on the real data**, with the app's own query run on the live database:

  | Filter | Before | Now |
  | --- | --- | --- |
  | Prep max 15 min | 0 | 14 |
  | No oven | 18 | 19 |
  | Prep max 15 min, no oven | 0 | 11 |
  | Prep max 15 min, total max 30 min, no oven | 0 | 7 |

- Lint and all 130 tests pass.
- **`npm run check` and `npm run build` fail on this Mac.** This is not from this task, which changes no app code: `Household.svelte` and `household.svelte.ts` differ only by case, and macOS mixes them up. The fix is written up in `023`.
- Not checked: the pages in a browser.

**Deviations** — "Last edited" (`updated_at`) was left as it was on the 18 recipes, because only times and tags were to change. Nothing was deployed; the app's code is the same.
