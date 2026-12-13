# Retseptid (food-recipes)

My recipes app: SvelteKit 3 (Svelte 5, static SPA) + Tauri 2, one Cloudflare Worker with D1.

- Live: https://food-recipes.food-1bb.workers.dev
- Recipes (markdown): `doc/recipes/`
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

Email (password reset, invitations) goes through Resend with EZY's key, from `noreply@ezysmart.cc`:
`npx wrangler secret put RESEND_API_KEY`. Sign-up takes an invitation, except on an empty database.
