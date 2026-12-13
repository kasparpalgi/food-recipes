# Feature candidates

**Decided 13 Dec 2026: our own app, not Mealie.** Login is built (`008`). Next, in order: recipes and my 28 in (`009`), filters and stars (`010`), import from URL (`011`), shopping list and week plan (`012`), account and sharing (`013`), categories, pictures, links, pantry and Estonian (`015`), AI fill and list pictures (`017`), new design (`018`), several homes (`016`), then what to cook from the pantry (`003`), AI search (`004`), Tartu (`005`).

**My advice: don't build the base yourself.** [Mealie](https://mealie.io) is free, runs on your own server, is mostly translated into Estonian and already does most of your list. I loaded 8 of your recipes into it and ran your filters (11 Dec 2026). Build only what it lacks: 4 cards instead of about 8.

Try it first: [demo.mealie.io](https://demo.mealie.io), the login is already filled in.

## Mealie does this today

- Filter by prep + cook time, stars, tags and "not made for 30 days"
- Stars: yours, or the others' average for dishes you haven't rated
- "No oven today": equipment has its own filter
- Mark a dish as made, today or on a past date
- What can I cook with what I have, and what's missing
- Shopping list that skips what's at home
- Recipes from a URL

With an AI key it also reads recipes from text, photos, PDFs and videos. I haven't tested that part.

## It lacks this, so we'd build it

The cards, in order:

1. **Set up Mealie** with your 23 recipes, tags and times.
2. **Pantry:** expiry dates, and dishes that use up what expires first. Key spice or just salt: today missing parsley counts as much as missing mince. "Always have" items go on the shopping list when they run out. Filter by prep time alone.
3. **AI search:** new recipes from the web that fit your filters.
4. **Tartu:** restaurant dishes with prices.

## Tags

Easy, healthy, unhealthy, light, filling, start the day before, freezes well, season.

Equipment, as its own filter: grill, oven, stove, air fryer, no cooking.

## Extras from the best-selling apps

- **Mealie already has** (by its docs)**:** weekly plan that fills the shopping list, cook mode that keeps the screen on, scaling, metric conversion, swaps for missing ingredients, random dinner.
- **Could add, pick any:** timers in the steps, freezer and leftovers, price per dish or weekly budget, fridge photo or receipt into the pantry, "won't eat" list per person.
- **I'd skip:** social feed, streaks, grocery ordering, voice and watch apps.

Looked at [ReciMe](https://www.recime.app), [Paprika](https://www.paprikaapp.com), [Samsung Food](https://samsungfood.com/food-plus), [AnyList](https://www.anylist.com/features), [Whipp](https://whipp.app) and SuperCook, plus the free Mealie, [Tandoor](https://docs.tandoor.dev) and [Grocy](https://grocy.info).

## What I checked

- **You need an AI key.** Only 3 of 12 Estonian recipe sites import without AI (valio.ee, rimi.ee, tuuliretseptid.ee). Without it Mealie also doesn't know that "sibulat" is "sibul": at most 6 of 12 ingredient lines matched.
- **Imports can be wrong.** bengingi.com, one of your sources, hands over a different dish than the page shows. Look before saving.
- **Tartu: no need to scrape every restaurant.** [päevapakkumised.ee](https://xn--pevapakkumised-5hb.ee/tartu) lists lunch offers from 119 Tartu places, 111 with prices. Ask them first. [Wolt's terms](https://explore.wolt.com/en/est/terms) forbid scraping.
- **Runner-up:** Tandoor has expiry dates, but no time filter.
