> Run with: Opus 5.5 / high

# Daily shop prices for recipe prices

## Original Requirement

[NEVER REMOVE]

Split out of `029-buyingItems`:

> Also, see ostutark repo planning and websites in Estonia showing prices of different shops. If we
> could daily see get from one of them (the best one) all the prices then we could also tell the
> recipe's price.

## What is there now

- A recipe already shows its price, from the prices each home types in on a recipe's page
  (`prices` table, by food key; `src/lib/cost.ts`). Task 024.
- The ostutark repo (`kasparpalgi/ostutark_v2`) has the same question open as its task
  `017-priceDataSourcing.md`: license the data or collect it, research only. Its
  `doc/Functionality.md` §3 lists the candidates (as it found them, not re-checked here):
  - [soodsamalt.ee](https://www.soodsamalt.ee/): 15+ stores incl. Lidl, Prisma, Maxima; 200k+
    products, daily
  - [toiduhind.ee](https://toiduhind.ee/): Rimi, Barbora, Selver, Coop; ~16k products, daily; has a
    meal planner
  - [ostukorvid.ee](https://ostukorvid.ee): 9 chains, price history, loyalty-card prices
- Its advice: ask a comparator for a licence or an API first. Copying a whole database may break the
  EU database right (Directive 96/9/EC, CJEU C-202/12 _Innoweb_). Only if they refuse, collect from the
  chains' own e-shops.

## The hard part

Shops sell products (an EAN, a brand, a pack size). Recipes need foods: "sibul", "kukeseened". Each
food key needs the product to price it by, for example the cheapest price per kg at the home's shops.
A person checks that mapping; AI may suggest it but never sets a price.

## Plan

1. Use ostutark 017's answer, or do its step 1 for this app: which source is best for food (chains,
   price per kg/l, daily, terms, an API).
2. Draft the e-mail in Estonian asking that source for an API or a licence: what we need is the food,
   price, price per unit, shop and date for about 150 foods. Offer attribution.
3. Once a human has an answer: a daily Cron Trigger on the Worker fills a `shop_prices` table
   (key, shop, cents, per, day). A home's own price wins; a shop price fills in where there is none, with
   its date and source shown.

## Needs a human

Sending the e-mail, and deciding on licence or collecting before step 3 is built.

_GitHub issue #30 — end the commit subject with `(#30)`._

_From Kanban card `905716db-9f74-4349-a844-1e1c338b9449`, moved to the agent list._

## Results

**Summary** — Steps 1 and 2 done; step 3 waits for a source's answer.

- ostutark 017 is still open (research only, unanswered), so step 1 was done here, in
  `doc/ShopPrices.md`: ostukorvid.ee, toiduhind.ee and soodsamalt.ee compared on chains, loyalty
  prices, price per kg, API, terms and who runs them.
- **Pick: ostukorvid.ee.** 9 chains incl. Lidl, Maxima and Prisma, loyalty-card prices, and above
  all hand-made food-level categories (Sibul, Kartul, Hakkliha, Riis, Jahu…) that already map shop
  products to the foods a recipe needs: the hard part of this task. Run by one person. Toiduhind.ee
  forbids scraping without written permission, covers 4 chains and runs its own recipe planner;
  soodsamalt.ee is the second ask.
- The Estonian e-mail asking ostukorvid.ee for daily cheapest price per kg/l/piece per category and
  chain (~75 foods, up to 150), with attribution offered, is in `doc/ShopPrices.md`.
- Step 3 (Cron Trigger, `shop_prices`, own price wins) split out to Backlog as
  `doc/todo/033-shopPricesCron.md`.

**Needs a human**

1. Send the e-mail in `doc/ShopPrices.md` to ostukorvid@gmail.com (fill in name and contact).
2. If no or no answer: send the same text to info@soodsamalt.ee.
3. Write the answer into `033-shopPricesCron.md` and queue it, or decide to collect from the
   chains' own e-shops instead.

**Files changed**

- Created `doc/ShopPrices.md`, `doc/todo/033-shopPricesCron.md`
- Renamed this file to `-BLOCKED.md`

**Verification** — Docs only: `prettier --check` on the new files passes. No code changed, so no
type check or tests. The site facts were read from the sites themselves on 2026-12-15.

**Deviations** — The app has 75 food keys, not ~150; the e-mail says "about 75, later up to 150".
No `package.json` bump: no app change.
