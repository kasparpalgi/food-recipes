> Run with: Sonnet 5.5 / medium

# Tartu restaurant dishes with prices

## Original Requirement

[NEVER REMOVE]

From `001-plan`:

> - Dishes in restaurants with prices and scrape all Tartu or manual AI import

## Needs you first

- Ask päevapakkumised.ee if we may read their Tartu page once a day.
- Want full menus, not only lunch? Ask info@restohinnad.ee. They list 150 Tartu restaurants with prices, updated nightly.

## Implementation Plan

1. Once a day read https://xn--pevapakkumised-5hb.ee/tartu and keep venue, dish, price and date. It is plain HTML and robots.txt allows it. On 11 Dec 2026 it had 119 Tartu venues, 111 with prices.
2. Everything else by hand: a photo, PDF or link of a menu goes to AI, I check the result, then it's saved.
3. One list with a max price and a word search.

Don't:

- Scrape Wolt. Their terms forbid copying the data and using bots.
- Call restohinnad.ee's API before they agree. Their robots.txt keeps bots out of it.

## Acceptance criteria

- Today's Tartu offers show venue, dish and price, and the price filter works.
- A photographed menu becomes a list I can correct before saving.
- When the source is down or has changed, the page says so and shows the date of the last good data.

## Verification

Compare ten offers with the source page and import one menu photo.

_GitHub issue #5 — end the commit subject with `(#5)`._
