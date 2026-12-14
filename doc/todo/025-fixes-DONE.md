> Run with: Opus 5.5 / high
> Machine: karel

# Fixes

## Original Requirement

[NEVER REMOVE]

When no photo and open recipe then on the top card title letters go from top to bottom not from left to right.

When importing from URL then run also AI enrich so it will get missing parts and find 1 top gourmet high rating recip URL and one Estonian and one video instruction

_From Kanban card `3cd2b39a-e384-4a6e-b2b5-d9b1efb8fedc`, moved to the agent list._

_GitHub issue #25 — end the commit subject with `(#25)`._

## Results

**Summary**

1. **Title letters stacked top to bottom.** On a recipe whose top card has no times, category or tags
   (usually the same recipes that have no photo), the title's box was as wide as that empty facts line:
   the column is `items-start`, and the title sizes itself to its container, which has no width of its
   own. So it collapsed to zero and every letter got its own line. The block now takes the column's full
   width (`RecipeHead.svelte`). Checked in headless Chrome at 1280 and 390 px, before (one letter per
   line) and after (two lines of words).
2. **Import from a link runs AI fill by itself**, right after the page is read. AI fill now also adds
   three links, each with its own comment: a **top-rated recipe** (a well-known cooking site, chef or
   magazine; searched by the dish's English name, which Workers AI makes from the title and the foods
   in English from `food-names.ts`, because the search finds no English sites by an Estonian name), an
   **Estonian recipe** and a **video**. They are added to the links already there, each page once. A
   kind is not searched again when a link with its comment is already there.
   - Kimi refuses parallel calls ("organization concurrency limit exceeded"), so the searches run one
     after another. A fill with all three takes about 10–15 s.
   - Tried against the real Kimi and Workers AI: "Kukeseenekaste" gave a chanterelle cream sauce page,
     nami-nami.ee and a YouTube video; "Hakklihakaste" gave a blog page, an English page for the dish and
     a video. Importing nami-nami.ee in the app filled in category, servings, prep time, tags and a video
     on its own. The AI gives no top-rated link when none of the found pages fits.

**Files changed** (all modified)
- `src/lib/RecipeHead.svelte`: full-width title block
- `worker/ai-fill.ts`: searches for and picks the top-rated, Estonian and video links
- `worker/ai-recipe.ts`: `englishName()`, the dish's English name with Workers AI
- `src/lib/AiFill.svelte`, `src/lib/RecipeForm.svelte`: `now` runs AI fill on an imported draft
- `src/lib/fill.ts`: found links are added to the ones in the form
- `src/lib/et.ts`: Estonian texts for the new comments and the hint
- `worker/ai-fill.spec.ts`, `src/lib/fill.spec.ts`: tests
- `package.json`: 0.17.0

**Verification**
- `npm run all`: check 0 errors, lint clean, 147 tests passed, build done
- Headless Chrome against `wrangler dev` with a local D1 and a test account: title screenshots, and the
  import page filling itself in
- Live calls to Kimi and Workers AI through the local Worker (shown above)

**Deviations**
- The top-rated link is searched by an English name from Workers AI. The first try gave "Honey cake"
  for "Kukeseenekaste", so it now gets the foods in English as well.
- AI fill by hand gets the three links too, not only imports.
