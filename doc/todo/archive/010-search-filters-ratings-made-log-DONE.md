> Run with: Opus 5.5 / high
> Machine: dell

# Search and filters: time, tags, equipment, stars, not made lately

## Original Requirement

[NEVER REMOVE]

> Run with: Sonnet 5.5 / medium

# Search and filters: time, tags, equipment, stars, not made lately

## Original Requirement

\[NEVER REMOVE\]

From `008-see001AndBuild`:

> Simple email/password auth and plan next few steps so we have basic recipes app like [mealie.io](http://mealie.io)

The filters come from `001-plan` (see `doc/features.md`).

Depends on: `009-recipes-crud-and-import-mine`.

## Implementation Plan

1. Tables: `ratings` (user, recipe, 1–5 stars), `cooked` (user, recipe, date).
2. On the recipe page: tap stars; "Made today" and "Made on…" buttons.
3. Filter bar on the list: word search, max prep time, max total time, tags, equipment (grill, oven, stove, air fryer, no cooking), min stars, "not made for X days". Filters live in the URL so a filter can be bookmarked.
4. Starter tags from `doc/features.md`: easy, healthy, unhealthy, light, filling, start the day before, freezes well, season.

## Acceptance criteria

- "Prep max 15 min" works on its own, and with "no oven".
- "Not made for 30 days" also lists dishes never made.
- A rating I give shows on the list straight away.

## Verification

Unit tests for the filter SQL builder; the criteria by hand.

NOTE: get some great design skill from internet and make a really nice looking out of the box not AI designed looking great design (shadcn, tailwind, svelte anumated icons, cool animations). 

*GitHub issue #10 — end the commit subject with* `(#10)`*.*

_From Kanban card `996a561f-6b13-486f-bbfb-a40873244ec9`, moved to the agent list._

_GitHub issue #10 — end the commit subject with `(#10)`._

## Results

**Summary** — Search, filters, stars and the made-on log are built and live at https://food-recipes.food-1bb.workers.dev. The app also has a new look.

- **Filter bar on the list.** Search looks in the title, description and ingredients. Under **Filters** you get:
  - sliders for max prep time and max prep + cook time
  - minimum stars
  - "Not made for" 7, 14, 30, 60 or 90 days
  - tag and equipment chips: tap a chip once to require it and twice to leave it out, so tapping "oven" twice means no oven.

  The filters live in the URL, so `/?prep=15&not=oven` can be bookmarked. Only the search row stays pinned while you scroll.
- **Recipe page:** tap the stars to rate (tap the same star again to clear). There is "I made it today", and "Made on…" with a date picker. Below them are the days you made it, and you can remove a day with its ×.
- **List rows** show your stars, the total time, "Made 12 days ago" or "Never made", and the tags. A rating you give shows as soon as you go back to the list.
- **Recipe form:** the starter tags (easy, healthy, unhealthy, light, filling, start the day before, freezes well, season) and the equipment (grill, oven, stove, air fryer, no cooking) are now chips you tap to add.
- **Data:** new tables `ratings` (user, recipe, 1–5) and `cooked` (user, recipe, day). Equipment uses tags, because your imported recipes already carry stove, oven, grill and air fryer as tags.
- **Design:** I added Anthropic's `frontend-design` skill (Apache 2.0) to `.claude/skills/`, so later UI work uses it too.
  - **shadcn-svelte** for buttons, inputs and the slider.
  - **Moving icons** (`@jis3r/icons`, MIT) for the animated icons; the stars pop when tapped.
  - **Palette:** spruce-green text on pale birch, chanterelle gold for stars and active filters, lingonberry red for excluded tags.
  - **Font:** Schibsted Grotesk, bundled so it works offline in Tauri.
  - **Motion:** list rows fade and slide when filters change. Reduced-motion settings are respected.

**Files changed**

- Created:
  - Database: `migrations/0004_ratings_cooked.sql`
  - Worker: `worker/list-query.ts` (the filter SQL builder), `worker/cooking.ts` (stars and made-on routes)
  - Tests: `worker/list-query.spec.ts`, `src/lib/filters.spec.ts`
  - App: `src/lib/filters.ts`, `src/lib/FilterBar.svelte`, `src/lib/Stars.svelte`, `src/lib/CookLog.svelte`
  - shadcn-svelte: `components.json`, `src/lib/utils.ts`, `src/lib/components/ui/{button,input,slider}`
  - Design skill: `.claude/skills/frontend-design/SKILL.md` and `LICENSE.txt`
  - Follow-up: `doc/todo/014-times-and-equipment-for-my-recipes.md`
- Modified:
  - Worker: `worker/recipes.ts` (filtered list, `/api/tags`, stars and made days on a recipe), `worker/index.ts`, `worker/recipes.spec.ts`
  - App: `src/lib/recipes.ts`, `src/lib/recipes.spec.ts`, `src/lib/index.ts`, `src/lib/RecipeForm.svelte`, `src/routes/layout.css`
  - Pages: `src/routes/+page.svelte`, `src/routes/recipes/[id]/+page.svelte`, the new and edit pages, `src/routes/login/+page.svelte`
  - Config: `eslint.config.js` (two rules off for shadcn's generated files only), `package.json` (0.3.0 → 0.4.0, new dependencies), `package-lock.json`

**Verification**

- `npm run all`: check 0 errors, lint clean, 40/40 tests pass, build ok.
- **Unit tests for the filter SQL builder** run the real SQL on SQLite with the real migrations. They cover:
  - prep ≤ 15, alone and with "no oven"
  - total time skipping recipes with no times
  - "not made for 30 days" including dishes never made
  - required and excluded tags
  - minimum stars using only my own ratings, not another account's
  - word search, with `%` and `_` matched as plain text
- **Worker tests** (local D1): rate, clear a rating, out-of-range stars give 400; a rating shows in the filtered list; mark made, reject impossible or future dates, remove a day; another account gets 404 for rating, marking and removing; `/api/tags` lists only my tags.
- **Headless Chrome at phone size**, on a local Worker with your 24 recipes imported into a test account:
  - Prep ≤ 15 gave 3 recipes, and adding "no oven" left 2.
  - The bookmarked URL `/?prep=15&not=oven` restored the same filters.
  - "Not made for 30 days" included the dishes never made.
  - After rating 4 stars and "I made it today", the list row showed 4 stars and "Made today".
  - The slider works by drag and by keyboard.
  - No console errors.
- **Live:** migration `0004` applied and deployed. With a throwaway account I checked the same three criteria on the live API, then deleted the account.
- **Not checked:** the Tauri window, and a real phone.

**Deviations**

- Equipment is stored as tags, not a separate field. The filter bar shows it as its own row, and "no oven" is the oven chip tapped twice.
- I added `/api/tags` so the chips include your own tags too (chanterelles, pickled and so on), plus the starter tags.
- I restyled the login, form and recipe pages too, so the whole app has the same look.
- Only 5 of your 24 recipes have times, so the time filters skip the rest until times are added. I filed `014-times-and-equipment-for-my-recipes.md` in the Backlog for that.
