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
