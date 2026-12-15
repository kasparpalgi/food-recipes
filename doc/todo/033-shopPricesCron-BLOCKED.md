> Run with: Sonnet 5.5 / medium

# Daily shop prices fill in recipe prices

## Original Requirement

[NEVER REMOVE]

Split out of `030-dailyShopPrices` (step 3):

> Also, see ostutark repo planning and websites in Estonia showing prices of different shops. If we
> could daily see get from one of them (the best one) all the prices then we could also tell the
> recipe's price.

## Start only when

A source has said yes. See `doc/ShopPrices.md`: ostukorvid.ee was asked first. Write its answer
(what we may take, how, what attribution) at the top of this file before building.

## Plan

1. Migration: `shop_prices (key, shop, cents, per, day, source)`, primary key (key, shop).
2. A map from our food keys to the source's categories, checked by a person (a small table in code
   is enough at 75 foods). Foods with no category get no shop price.
3. A daily Cron Trigger in the Worker (`scheduled` handler, `[triggers] crons` in wrangler config)
   fetches the allowed data and upserts `shop_prices`. Skip and log on a bad answer; never write zero.
4. `/api/prices` GET: a home's own price wins; a shop price fills in where there is none, carrying
   its shop, day and source. Older than 7 days: not used.
5. Recipe page: a filled-in price shows "Rimi, 14.12, ostukorvid.ee" with the link the licence asks for.

## Verification

- [ ] Worker spec: own price beats shop price; stale shop price is ignored
- [ ] `npm run check` and tests green

_GitHub issue #33 — end the commit subject with `(#33)`._

_From Kanban card `7eb6b976-4d8c-4bd9-ab1b-2ca00254f8fe`, moved to the agent list._

## Results

**Summary** — Not built. The task says "Start only when a source has said yes", and no source has answered. The task file has no licence answer at the top, and `doc/ShopPrices.md` holds only the draft e-mail to ostukorvid.ee. Scraping or caching a comparator's prices without permission risks the EU database right, so I built nothing.
**Files changed** — none, apart from this Results section and the rename to `-BLOCKED.md`.
**Verification** — not applicable, since no code changed.
**Acceptance criteria**
- [ ] Worker spec: own price beats shop price; stale shop price is ignored — not built, waiting on licence.
- [ ] `npm run check` and tests green — nothing changed.
**Deviations** — None.

**What I need from a person**
1. Send the e-mail draft in `doc/ShopPrices.md` to ostukorvid@gmail.com. If they say no, use the same text for info@soodsamalt.ee.
2. Paste the answer at the top of this file: what we may take, how (API, file or page), and the attribution and link they want.
3. Move the card back to the agent list and the plan (steps 1–5) will be built.
