# Rets Ept (food-recipes)

_Retsilt maitsev._

My recipes app: SvelteKit 3 (Svelte 5, static SPA) + Tauri 2, one Cloudflare Worker with D1.

- Live: https://retsept.ezysmart.ee. That is the `retsept` Worker in the EZY Cloudflare account (where
  the ezysmart.ee zone is): it passes every request on to https://food-recipes.food-1bb.workers.dev, this
  app in the Food account. Its code is a few lines, edited in the dashboard. The new name,
  rets.ezysmart.ee, is not on it yet (`doc/todo/035`): until it is, `SITE` in `src/lib/brand.ts` stays the
  old name. The Tauri app and `scripts/` call workers.dev directly
- Recipes (markdown): `doc/recipes/`
- Language: Estonian, or English from the account page. Texts are in `src/lib/et.ts`, by their English text.
  Food names are in `src/lib/food-names.ts`
- A recipe can be written in any language. When it is opened after saving, Kimi translates it into Estonian and
  English, and both are kept until it is saved again (`worker/translate.ts`). Logged out you see the kept
  Estonian one, or the English one if you pick English; search engines get the Estonian one. A visitor never starts a translation
- Plans and task history: `doc/todo/`, features: `doc/features.md`

## Run

```bash
npm i
npm run dev          # web on http://localhost:1420
npm run t            # Tauri desktop app
npm run all          # check + lint + tests + build
```

## Homes

People share a home: its week plan, shopping list and pantry. One person can be in several homes,
each shared with other people.

- Anyone can sign up. Recipes are public unless ticked otherwise: every user sees them in their
  list, and anyone with the link can read them. Your email shows only to people you share a home
  with. Logged out, `/` is a landing page with a 5-star pick of the day (`/api/daily`). "Private to household": only the homes picked
  for it. "Private to me": only you. Who sees what: `worker/access.ts`
- Plan, list and pantry are asked for with the id of the open home
- The open home is remembered per device and sent as `X-Home`. The Worker checks that you are in it
- Stars are each person's own. "Made on" days count for everyone in the home

## Amounts

Tap an ingredient's amount on the recipe page and type how much you have of it ("400", "0,4 kg"): the other
amounts, the servings, the cost, the shopping list and the week follow. Servings can then be 3,2. A recipe
that doesn't say how many it serves works too: `servings` in the API is then how many times to make it.

An imported recipe comes in metric (`worker/metric.ts`): cups in ml, pounds and ounces in g, inches in cm, °F
in °C. If the page gives both, its own metric amount is used. Spoons stay.

## Order of the list

Random, drawn anew each time the app is opened or reloaded; it stays put while filtering and on the way back
from a recipe. The menu above the list has the others: newest, best rated, quickest, not made for longest, A–Z.
Like the filters, the choice is in the address (`?sort=newest`), not remembered. `src/lib/sort.ts`

## Search

The search box finds a recipe by its title, description or ingredients, as written and in its kept
translations: "hakkliha" finds one with "ground beef". A food in `src/lib/food-names.ts` is found by any of its
forms: "mesi" finds "mett". `worker/list-query.ts`

## Flags

The flag emoji in a recipe's title says which country the dish is from; it is not kept anywhere else. The
filters offer every flag that is in a title (`/api/flags`, `?flag=am`; several: any of them). There and in the
recipe form, typing the first letters finds a country, in Estonian or English. `src/lib/flags.ts`

## Addresses and search engines

A recipe is at `/recipes/12-kukeseenekaste`; only the number counts (`src/lib/slug.ts`). For `/` and a
public recipe the Worker puts the title, description, canonical address, share picture and schema.org
WebSite or Recipe into the page's head (`worker/head.ts`), and lists them in `/sitemap.xml`
(`worker/public.ts`). Any other recipe page says `X-Robots-Tag: noindex`, and `static/robots.txt` keeps
crawlers out of the pages behind a login. Logged out, a public recipe opens read-only.

- The share picture for pages without one of their own: `static/og.png`, the logo on navy at 1200×630
- The address search engines see: `SITE` in `src/lib/brand.ts`, and the Sitemap line in `robots.txt`
- Google Search Console: the sitemap is https://rets.ezysmart.ee/sitemap.xml

## Shopping, pantry and week

- A recipe puts all its ingredients on the list, without what is always at home, or one line at a time
  (the small cart). One line goes on even if it is always at home: it ran out. `worker/shopping.ts`
- What is ticked, in the basket, goes to the pantry in one tap. It is a new pack: its amount replaces the
  old one's and the best-before day is cleared
- The week shows its planned dishes and the ones made on its days, planned or not (`worker/plan.ts`)

## Prices

Each home keeps, for a food, the shop it is bought from and its price (`prices`, by the same food key as the
shopping list). It is set on a recipe's page and counts in every recipe with that food and on the shopping list.
A food without its own price borrows that of the longest priced food in its name, 5 letters or more: "tomat"
prices "kirsstomat" (`priceFor` in `src/lib/prices.ts`). Under each price, small and gray: when it was set ("2 p tagasi").

- The shops to choose from: `src/lib/shops.ts`. Each home picks its set on the account page
- What an amount costs: `src/lib/cost.ts`. Pieces can't be counted from a price per kg, so those are left out of the sum

## Design

Every recipe is a matchbox label: one flat ink, with its photo or a drawing chosen by its title.

Two colors, from the logo: navy `#232F3E` and orange `#FF9900`. Labels are navy, cream or mist;
orange marks what stands out (the open tab, today, a ticked item, pots on a label). Red is only for errors.

- The logo: `static/logo.svg`; the icon (tab, nav, Tauri via `npx tauri icon`): `src/lib/assets/favicon.svg`

- Colors, fonts and shared classes: `src/routes/layout.css`. Changing from page to page: `motion.css` beside it
- How things come, go and make room: `src/lib/motion.ts`. With "reduce motion" on in the system settings they only fade
- Icons that move: `src/lib/MovingIcon.svelte` with [`@jis3r/icons`](https://movingicons.dev), as on tekdok
- Which drawing a title gets: `src/lib/cover.ts`. The drawings: `src/lib/cover/`
- `src/lib/components/ui/` stays as the shadcn CLI writes it. Style `src/lib/Button.svelte` instead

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
fills only what is empty. The account allows 10 answers a minute. Moonshot retires its models after about a
year; then every AI feature but import says it could not do it, and the new name goes into `worker/kimi.ts`.
What Kimi said when it refused is in the Worker's log as `Kimi /chat/completions 404: …`.

"What to cook?" (`/suggest`, from the Pantry page) uses the same key. The home's recipes are ranked
against the pantry without AI (`worker/stock.ts`), then Kimi picks up to 5 and says why, following
each person's taste text (`users.taste`, NULL = the default in `worker/suggest.ts`). With "Search
the web too" it makes one search and offers up to 3 recipes from pages it opened.

"Suggest with AI" on the new recipe page (`worker/ideas.ts`) asks Kimi, with no search, for 10
dishes the home has no recipe for, by the same taste text (also in Account) and the recipes I rate
and cook; "Consider my ingredients" adds the pantry, fresh meat and fish first, and a prompt of my own for this time wins over the taste.
A small model picks the dishes in English and the usual one translates them: together about 20 seconds. "Add" puts the name in the form, and AI fill
does the rest.

Email (password reset, invitations) goes through Resend with EZY's key, from `noreply@ezysmart.cc`:
`npx wrangler secret put RESEND_API_KEY`. Anyone can sign up; an invitation also puts the new account in the inviter's home.

Sign-up asks for a Cloudflare Turnstile CAPTCHA (except with an invitation) once both keys are set.
Add a widget at dash.cloudflare.com → Turnstile for `rets.ezysmart.ee`,
`food-recipes.food-1bb.workers.dev` and `localhost`, then `npx wrangler secret put TURNSTILE_SITEKEY`
and `npx wrangler secret put TURNSTILE_SECRET`. No redeploy needed. In the Tauri app, sign-up then
points to the website.
