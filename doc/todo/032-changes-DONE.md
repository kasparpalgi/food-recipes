> Run with: Opus 5.5 / high

# Changes

## Original Requirement

[NEVER REMOVE]

Make recipes available on all homes. We share in homes with other people the week plan and shopping list and what we have in the house. Recipes shall be shared with everybody with whom you have at least with one household in common. Recipes by default also all public unless you tick pick "provate to me" or "private to household". Have also nicer urls to recipes and make them SEO friendly.

_From Kanban card `a2478eae-97ca-418f-9402-bcb406200464`, moved to the agent list._

_GitHub issue #32 — end the commit subject with `(#32)`._

## Results

**Summary** — Recipes are no longer tied to the home you have open. Each one has a visibility,
`public` by default:

- **Public**: everyone who shares at least one home with the author sees it, in every home they
  open. Anyone with the link can read it, without logging in.
- **Private to household**: only the homes picked for it (the old behaviour, with its "Also in" home
  picker). These now also show in every home of the people in them.
- **Private to me**: only the author.

The recipe form has a "Who sees it" picker (`VisibilityField.svelte`). Saving without a visibility
keeps the old one; a new recipe is public.

Nicer addresses: `/recipes/12-kukeseenekaste` (`src/lib/slug.ts`). Only the number counts, so old
`/recipes/12` links and translated titles still open the recipe. For search engines, the Worker adds
to a public recipe's page a `<title>`, meta description, canonical URL, Open Graph tags and a
schema.org `Recipe` JSON-LD block (`worker/public.ts`). It also serves `/sitemap.xml` with every
public recipe, and `robots.txt` points to it. Opened logged out, a public recipe is read-only: no
edit, stars, made days, prices, shopping or AI translation. A non-public recipe sends a logged-out
visitor to /login. A logged-in person who doesn't share a home with the author gets the same
read-only view (`guest: true`).

**Files changed**
- Created: `migrations/0013_visibility.sql`, `worker/public.ts`, `worker/visibility.spec.ts`,
  `src/lib/slug.ts`, `src/lib/slug.spec.ts`, `src/lib/VisibilityField.svelte`
- Modified: `worker/access.ts` (VISIBLE now takes my user id, not the open home), `worker/recipes.ts`,
  `list-query.ts`, `plan.ts`, `shopping.ts`, `cooking.ts`, `stock.ts`, `suggest.ts`, `ideas.ts`,
  `translations.ts`, `ai-fill.ts`, `household.ts`, `index.ts`, `mail.ts`; `wrangler.jsonc`
  (`run_worker_first` adds `/recipes/*`, `/sitemap.xml`), `static/robots.txt`;
  `src/lib/{recipes.ts,brand.ts,et.ts,index.ts,RecipeForm,RecipeCard,RecipeHead,Ingredients,DayDish,Suggestion}`,
  `src/routes/+layout.svelte`, `src/routes/recipes/[id]/+page.svelte`, `.../edit/+page.svelte`;
  specs `homes`, `household`, `recipes`; `README.md`; version 0.22.0

**Verification**
- `npm run all` (svelte-check + tsc, prettier + eslint, 173 tests, build): passed
- New specs: visibility defaults and keeps on resave; public shows in every home of people who share
  a home, never to strangers' lists; "me" only to me; logged-out read with no emails; sitemap; head
  escaping and JSON-LD
- Checked once against the real build (temporary spec, deleted): a public recipe's page has the
  head tags, a private one's has none, `/recipes/new` still serves the app
- Not clicked through in a browser

**Deviations**
- **Existing recipes become public** when the migration runs, because the request says public is
  the default. They will show to everyone you share a home with and be listed in `/sitemap.xml`.
  To keep some private, edit them after deploying, or run before deploying:
  `UPDATE recipes SET visibility = 'homes'` (all, or `WHERE id IN (…)`).
- **Not deployed.** Run `npm run db:migrate` first, then `npm run deploy`.
- The slug comes from the original title. The canonical URL is that one, so an English-titled link
  still works and points search engines to the original.
