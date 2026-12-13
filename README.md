# Retseptid (food-recipes)

My recipes app: SvelteKit 3 (Svelte 5, static SPA) + Tauri 2, one Cloudflare Worker with D1.

- Live: https://food-recipes.food-1bb.workers.dev
- Recipes (markdown): `doc/recipes/`
- Language: Estonian, or English from the account page. Texts are in `src/lib/et.ts`, by their English text
- Plans and task history: `doc/todo/`, features: `doc/features.md`

## Run

```bash
npm i
npm run dev          # web on http://localhost:1420
npm run t            # Tauri desktop app
npm run all          # check + lint + tests + build
```

## Deploy (Cloudflare)

Copy `.env.example` to `.env` and fill in the account API token, then:

```bash
set -a; . ./.env; set +a
npm run db:migrate   # D1 migrations in migrations/
npm run deploy       # build + wrangler deploy
```

`wrangler.jsonc`: the Worker (`worker/index.ts`) serves `build/` and answers `/api/*` with D1. Workers AI (`AI` binding)
reads imported pages that have no recipe data. It needs no key, but `npm run worker:dev` needs
the `.env` token, and every call counts towards the account's free daily AI allowance.

Uploaded pictures are in the R2 bucket `food` (EU), through the Worker's `IMAGES` binding, so the
R2 keys in `.env` are not used by the app. `npm run worker:dev` uses a local bucket.

"AI fill" in the recipe form uses Kimi (Moonshot AI) with EZY's key, `KIMI_API_KEY` in `.env` and
`npx wrangler secret put KIMI_API_KEY`. It searches the web ($0.005 a time), opens the pages and
fills only what is empty. The account allows 3 fills a minute.

Email (password reset, invitations) goes through Resend with EZY's key, from `noreply@ezysmart.cc`:
`npx wrangler secret put RESEND_API_KEY`. Sign-up takes an invitation, except on an empty database.
