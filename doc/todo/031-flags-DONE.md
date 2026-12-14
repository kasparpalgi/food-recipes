> Run with: Opus 5.5 / medium
> Machine: dell

# Flags

## Original Requirement

[NEVER REMOVE]

Add flags to the dishes titles where missing and where the recipe is country specific (not all are)

_From Kanban card `7bcd37f1-f4dc-4372-8eda-d923c9f4f591`, moved to the agent list._

_GitHub issue #31 — end the commit subject with `(#31)`._

## Results

**Summary** — Most of your 82 dish titles already had a flag. I added the 5 that were missing on dishes from one country, straight in the live database. Nothing else in the recipes was touched.

| Dish | Before | After |
| --- | --- | --- |
| 42 | Vorstikaste | Vorstikaste 🇪🇪 |
| 44 | Frikadellisupp | Frikadellisupp 🇪🇪 |
| 62 | Tortilla Española | Tortilla Española 🇪🇸 |
| 68 | Perfect Steak Frites | Perfect Steak Frites 🇫🇷 |
| 56 | Estonian title: Spaghetti Bolognese | Spaghetti Bolognese 🇮🇹 (the English title already had it) |

**No flag, on purpose:** Praekartul, Soolakurk, French/English fries, Greetede kana, Chorizo Risotto Recipe, Roasted Fish, and the chanterelle dishes (kukeseen…) other than the ones you had already flagged. They are made in many countries, or are your own versions.

**Worth a look, not changed:** khachapuri, khinkali and ajapsandali (Ajabsandal) are usually counted as Georgian 🇬🇪, but they carry 🇦🇲. Change them in the app if you want; your own flags were left alone.

**Files changed** — Data only: 4 rows in `recipes` and 1 in `translations` in the live D1 (`wrangler d1 execute --remote`). Each update matched the old title, so a dish renamed in the meantime would have been skipped. In the repo, only this file.

**Verification** — I read the 5 titles back from the live database after saving and all 5 were right. No code changed, so I skipped lint, check and tests, and did not bump the version.

**Deviations** — None.
