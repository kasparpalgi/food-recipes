> Run with: Opus 5.5 / high
> Machine: dell

# See 001 and build auth

## Original Requirement

[NEVER REMOVE]

Simple email/password auth and plan next few steps so we have basic recipes app like [mealie.io](http://mealie.io)

_From Kanban card `65394be0-f80d-432c-98d3-ac1aa65847cf`, moved to the agent list._

_GitHub issue #8 — end the commit subject with `(#8)`._

## Results

**Summary** — Login is live at https://food-recipes.food-1bb.workers.dev. Every page except `/login` needs an account. The next steps are 5 Backlog cards.

- **Sign up and log in** with email and password. The login page switches between "Log in" and "Create account". The home page shows your email and a "Log out" button.
- **How it works:** passwords are stored as PBKDF2-SHA256 (100 000 rounds, the most Workers allows). Logging in gives a session token that lasts 90 days. The app keeps it in the browser and sends it with each request. The database stores only a hash of it. Tokens work in Tauri too, where cookies would not.
- **For the next features:** `currentUser(req, db)` in `worker/auth.ts` returns the logged-in user or null.
- **Open signup:** anyone who finds the link can create an account. Card `013` decides whether to keep that.

**Next steps (Backlog, in order)** — Mealie is out, so these build what it would have given us:

1. `009` Recipes: add, view, edit, and your 28 markdown recipes in
2. `010` Filters: time, tags, equipment, stars, "not made lately"
3. `011` Import a recipe from a URL
4. `012` Shopping list and week plan
5. `013` Account: change password, reset by email, share with family, login limits

Then the older `003` pantry, `004` AI search and `005` Tartu. I added a note to `003` and `004` that they no longer use Mealie, and put the order at the top of `doc/features.md`.

**Files changed**

- Created: `migrations/0002_auth.sql`, `worker/auth.ts`, `worker/crypto.ts`, `worker/crypto.spec.ts`, `src/lib/auth.svelte.ts`, `src/routes/login/+page.svelte`, `doc/todo/009`–`013`.
- Modified: `worker/index.ts` (routes, CORS for Tauri), `src/lib/api.ts` (token, `api()` helper), `src/lib/api.spec.ts`, `src/lib/index.ts`, `src/routes/+layout.svelte` (sends you to login), `src/routes/+page.svelte`, `vite.config.ts` (tests in `worker/`), `doc/features.md`, `doc/todo/003`, `doc/todo/004`. Version 0.1.0 → 0.2.0.

**Verification**

- `npm run all`: check 0 errors, lint clean, 8/8 tests pass, build ok.
- Local Worker + local D1, with curl: signup, duplicate email (409), short password (400), wrong password (401), login with different capitals, `me`, logout, then `me` refused (401). Tauri pre-flight request ok.
- Headless Chrome at phone size, local and live: sent to `/login`, wrong password shows an error, signup goes home and shows the email, stays logged in after reload, `/login` sends a logged-in user home, log out goes back to login.
- Live: migration `0002_auth.sql` ran on the live database, deployed. 5 logins at about 0.23 s each and no CPU-limit errors (a hash costs about 50 ms of CPU). I deleted the test accounts afterwards, so the live database has 0 users.
- Not tested: the Tauri window, because this machine has no screen session.

**Deviations** — No password reset or login limit yet. Both are in `013`.
