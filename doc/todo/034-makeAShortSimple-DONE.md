> Run with: Opus 5.5 / medium

# Make a short simple landing page where in the top there is a daily pick one 5* recipe

## Original Requirement

[NEVER REMOVE]

Everybody can sign up and unless it's private, everybody can see everybody's recipes

_From Kanban card `fa0538ab-2478-4663-90cd-dc4b84a8f78a`, moved to the agent list._

_GitHub issue #34 — end the commit subject with `(#34)`._

## Results

**Summary** — A short landing page and open sign-up:

- **Landing page**: logged out, `/` shows the logo, a "Log in" button, the **pick of the day** at the
  top, one line on what the app is, and "Create account". The pick is one public recipe that
  everyone who rated it gave 5 stars. It is the same for everybody all day and changes the next
  day (`GET /api/daily`, `worker/daily.ts`). If there is no 5★ recipe yet, a short line says so.
  Logged in, `/` is the recipe list as before.
- **Anyone can sign up**: no invitation needed. "Create account" opens `/login?signup`, and the
  login form has "No account? Create one". An invitation still puts the new account in the
  inviter's home.
- **Everybody sees everybody's public recipes**: a public recipe is now in every user's list, and
  anyone logged in can rate, plan and shop it. Before, you had to share a home with its author.
  "Private to household" and "Private to me" work as before. A stranger's recipe shows no email:
  `added_by` is `''` unless you share a home. The Edit button now checks for `added_by === null`.

**Files changed**
- Created: `worker/daily.ts`, `src/lib/Landing.svelte`, `src/routes/+page.svelte` (picks Landing
  or the list)
- Renamed: `src/routes/+page.svelte` → `src/routes/RecipeList.svelte` (unchanged)
- Modified: `worker/access.ts` (VISIBLE, ADDED_BY), `worker/auth.ts` (no invitation gate),
  `worker/index.ts`, `src/routes/+layout.svelte` (`/` public), `src/routes/login/+page.svelte`,
  `src/routes/recipes/[id]/+page.svelte`, `src/lib/{index.ts,recipes.ts,et.ts}`, `README.md`;
  specs `auth`, `visibility`, `household`, `recipes`, `list-query`, `shopping`, `translations`;
  version 0.23.0

**Verification**
- `npm run all` (svelte-check + tsc, prettier + eslint, 174 tests, build): passed
- New or changed tests: anyone can sign up, and a taken address gets 409. A public recipe is in a
  stranger's list without the author's email. The daily pick is null with no 5★ recipe, skips a
  private 5★ one, and drops a recipe once someone gives it 4★.
- Specs that used public recipes to test "a stranger can't see it" now use private ones
- Not clicked through in a browser

**Deviations**
- **This widens who sees recipes.** Every existing public recipe (all of them, after migration
  0013) will be in every user's list once this is deployed. To keep some private, mark them
  "Private to household" first.
- **Open sign-up has no bot guard** beyond the existing login limit. If spam accounts show up, add
  Turnstile or an email check.
- Not deployed: `npm run deploy` (no new migration).
