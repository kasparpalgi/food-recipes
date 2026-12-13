> Run with: Opus 5.5 / medium
> Machine: mac

# Import a recipe from a URL

## Original Requirement

[NEVER REMOVE]

> Run with: Sonnet 5.5 / medium

# Import a recipe from a URL

## Original Requirement

\[NEVER REMOVE\]

From `008-see001AndBuild`:

> Simple email/password auth and plan next few steps so we have basic recipes app like [mealie.io](http://mealie.io)

Depends on: `009-recipes-crud-and-import-mine`.

## Implementation Plan

1. Paste a link. The Worker fetches the page and reads its schema.org `Recipe` JSON-LD (what Mealie does).
2. Pages without it: send the page text to AI and ask for the same fields. Needs an AI key as a Worker secret; only logged-in users may call it.
3. The result opens in the edit form from 009. Nothing is saved until I press Save.

From `001-plan`: only valio.ee, rimi.ee and tuuliretseptid.ee had JSON-LD among 12 Estonian sites, so step 2 matters. bengingi.com hands over a different dish than its page shows, hence the check before saving.

## Acceptance criteria

- A rimi.ee recipe imports with title, times, ingredients and steps, without AI.
- A site with no JSON-LD imports through AI.
- A link that is not a recipe says so.

## Verification

Import five links (three with JSON-LD, two without) and compare each with the page.

_From Kanban card `80f65f3b-2706-4cde-8f30-cd58f7882b30`, moved to the agent list._

_GitHub issue #11 — end the commit subject with `(#11)`._

## Results

**Summary** — Import is live at https://food-recipes.food-1bb.workers.dev. Under "Add recipe", paste a link and tap Import. The recipe fills the normal form, and nothing is saved until you press Save.

- **Pages with recipe data** (rimi.ee, tuuliretseptid.ee and most big recipe sites) are read directly, without AI, in about 1–2 seconds.
- **Other pages** go to AI, which takes about 5–25 seconds. The form says "Read by AI".
- **No AI key needed.** It uses Cloudflare's own AI (Gemma 4) in your existing account. An import used about 30–130 of the 10,000 free units a day.
- **Not a recipe:** the app says "No recipe found on that page". Links that can't be opened get their own message.

**Files changed**

- Created: `worker/import.ts` (endpoint), `worker/jsonld.ts` (recipe data), `worker/ai-recipe.ts` (AI), `worker/html.ts` (page text), `worker/import.spec.ts`
- Modified: `worker/index.ts`, `worker/recipes.spec.ts`, `wrangler.jsonc` (AI binding), `src/lib/recipes.ts`, `src/lib/RecipeForm.svelte`, `src/routes/recipes/new/+page.svelte`, `README.md`, `package.json` and `package-lock.json` (0.4.0 → 0.5.0)

**Verification**

- `npm run all`: check 0 errors, lint clean, 50/50 tests pass, build ok.
- **Five links on the live site**, with a throwaway account that I then deleted:
  - Recipe data: rimi.ee (pea soup), tuuliretseptid.ee, kingarthurbaking.com
  - AI: aedjatoit.ee, kaleidos.ee
- **Compared with the pages:** for the three recipe-data links I compared the result with the data in the page, not with what the page shows on screen. For the two AI pages I read the aedjatoit.ee ingredients and steps against the page text. A script also looked up each word of four AI imports (those two, nami-nami.ee, perenaine.ee) on the page and found no wrong ones in that run.
- **Not a recipe:** err.ee on the live site; example.com, a YouTube video and rimi.ee's recipe list locally.
- **Phone-size Chrome, local:** a failed link showed its message; the rimi.ee recipe filled the form, saved and opened.
- **Not checked:** the Tauri window, a real phone, and a valio.ee recipe (my test link led to their home page).

**Deviations and things to know**

- Cloudflare's AI instead of an AI key as a Worker secret.
- **The AI can slip a letter.** In earlier runs it wrote "Tomcatpasta" for "Tomatipasta", so glance over AI imports before saving. It can also miss servings, or count resting time as cooking time.
- If a page gives only a total time (rimi.ee does), it goes into "Cook min".
- bengingi.com still hands over the wrong dish, as you noted. The check before saving is the only guard.
- Anyone who signs up can use the AI, because signup is open. That could use up the daily free allowance. Card 013 already asks whether to close signup.
- Tags are left empty for you to tap.
