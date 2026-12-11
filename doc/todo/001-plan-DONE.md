> Run with: Opus 5.5 / max
> Machine: dell

# Plan

## Original Requirement

[NEVER REMOVE]

All my receipts

Filter:

- Pret time
- Rating in 5 stars by me only or other users, too who I share with
- Max Prep teime / Prep + cook time
- Enter what components I have and utilise max of them (set expire date to componentss) - use AI to know what components could be missing and what are just eg. salt, pepper, etc. But some foods may have important spice, too that is important. Some components i can mark if over - must buy - want always to have. 
- Use AI to find recips with my filters
- Tags (think what eg. grill and oven for sure as can't do it always , then easy, healthy/unhealthy and light)
- Haven't eaten X time (possible to mark ate today or in past)

Shopping list

Import recips from URL

AI enter recipe to my menu

Dishes in restaurants with prices and scrape all Tartu or manual AI import

Research best selling apps and free ones what else functionality

Write feature candidates shortly - don't want to read tons of materials.

_From Kanban card `2034fae3-e77d-4c69-8b4d-f69d7fa3b6db`, moved to the agent list._

_GitHub issue #1 — end the commit subject with `(#1)`._

## Results

**Summary** — The feature candidates are on one page: [doc/features.md](https://github.com/kasparpalgi/food-recipes/blob/main/doc/features.md).

My advice: use [Mealie](https://mealie.io) (free, on your own server) as the base and build only what it lacks. I ran it here with 8 of your recipes. Filtering by time, stars, "not made for 30 days" and "no oven" gave the right dishes, and so did "what can I cook with what I have". It has no expiry dates, doesn't tell a key spice from salt, can't search for new recipes with AI and has no restaurants.

**You decide**

1. Mealie as the base, or your own app from scratch? From scratch is about 8 cards instead of 4.
2. Which extras from the best-selling apps? They're on the page and get no cards until you pick.
3. If Mealie: which server, and which AI key? Without AI only 3 of 12 Estonian recipe sites import.

**Files changed** — Created `doc/features.md` and four Backlog tasks in `doc/todo/`: set up Mealie, pantry, AI recipe search, Tartu dishes with prices. No recipes were changed.

**Verification**

- 8 filter checks on the test Mealie gave the right dishes. "Not made for 30 days" also shows dishes you've never made.
- Every link opens, except that samsungfood.com refuses my automated check.
- This repo has no code, so there were no tests to run.
- The test Mealie is deleted, with its data.

**Not tested** — AI import (needs a key) and Mealie on a real phone. The two pictures are from a phone-size browser window, and their stars are values I made up.

**Deviations** — I didn't start building, because question 1 changes what gets built. The Google Sheet linked in the README is private, so any recipes in it aren't counted.
