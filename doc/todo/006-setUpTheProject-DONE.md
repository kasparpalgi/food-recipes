> Run with: Opus 5.5 / medium
> Machine: karel

# Set up the project

## Original Requirement

[NEVER REMOVE]

Stack: SvelteKit, Tauri 2 and my classic stack. See eg. EZY.

Host at Cloudfare (see .env and if needed then Cloudfare open in MAc's Chrome's Claude extension tabgroup - create needed API key to access there)

_From Kanban card `3dc18737-ad1f-4bff-93cc-2c3198f704d4`, moved to the agent list._

_GitHub issue #6 — end the commit subject with `(#6)`._

## Results

**Summary** — The app is set up and live at https://food-recipes.food-1bb.workers.dev. It uses SvelteKit with Tauri 2, like EZY. For now the page only shows "API ok, database ok". The real screens come with the Backlog cards.

- **Web:** a SvelteKit 3 / Svelte 5 static app with Tailwind 4, TypeScript, ESLint, Prettier and Vitest. Dev runs on port 1420, like EZY.
- **Desktop/phone:** Tauri 2 is in `src-tauri/`, id `com.kasparpalgi.recipes`. `npm run t` opens the desktop app.
- **Cloudflare:** one Worker (`worker/index.ts`) serves the site and `/api/*`. It uses a D1 database `food-recipes` in western Europe. EZY splits this across several Workers; one is enough here.
- **Cloudflare account:** "Food@e-stonia.co.uk's Account" (the one signed in to Chrome). I made an account API token there, "food-recipes deploy (wrangler)", with Workers edit and D1 write. It is in `.env`, which git ignores, and in the main checkout's `.env`. `.env.example` shows the format.
- **Recipes moved:** they're now in `recipes/` so they don't mix with the app code. AGENTS.md points there now.

**Files changed**
- Created: `package.json`, `vite.config.ts`, `src/`, `src-tauri/`, `worker/`, `migrations/0001_init.sql`, `wrangler.jsonc`, `.env.example`, `.gitignore`, `.prettierignore`, ESLint/Prettier configs.
- Modified: `README.md`, `CLAUDE.md` (About + stack), `AGENTS.md` (recipe folder).
- Moved: every recipe `.md` file and the `kukeseen/` and `side/` folders, into `recipes/`.

**Verification**
- `npm run check`: 0 errors. `npm run lint`: clean. `npm test`: 2/2 pass. `npm run build`: ok.
- `cargo build` of `src-tauri`: ok. I didn't open the Tauri window, because this machine has no screen session.
- Live: `/api/health` returns `{"ok":true,"db":true}`. Chrome on the Mac shows "API ok, database ok". Deep links open the app (200 on a browser navigation). Unknown `/api/*` returns 404.
- D1 migration `0001_init.sql` ran on the live database.

**Deviations**
- No custom domain yet, only the workers.dev address. Tell me the domain if you want one.
- The database has no recipe tables yet. Each feature adds its own when it is built.
- Not set up yet: Android/iOS builds, shadcn-svelte, Sentry.
