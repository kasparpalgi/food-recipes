> Run with: Opus 5.5 / xhigh
> Machine: dell

# Buying items

## Original Requirement

[NEVER REMOVE]

When I add to the basket, I shall also one-click add them from there to "sahver" and from recipe I shall be able to also add to buy list individually (tiny basket icon).

Also, see ostutark repo planning and websites in Estonia showing prices of different shops. If we could daily see get from one of them (the best one) all the prices then we could also tell the recipe's price.

_From Kanban card `70c3b5bb-038f-47aa-b75b-35a7af60ed23`, moved to the agent list._

_GitHub issue #29 — end the commit subject with `(#29)`._

## Added during the run

> Once done also make in "Nädal" seen items I added in a way "Tegin" -> date in past

## Results

**Summary**

- **Basket → pantry in one tap.** On the shopping list, "In the basket" has a button "Pane sahvrisse (n)". It
  puts every ticked line in the pantry and takes it off the list, then says "Sahvrisse pandud: n. Ava sahver".
  Each line is a new pack: its amount replaces the old one's and the best-before day is cleared; "always
  have" stays (`POST /api/shopping/ticked/pantry`, one D1 batch).
- **One ingredient onto the list.** Every recipe line with something to buy has a small cart at its right;
  a tap puts that line, scaled to the servings shown, on the list and turns into an orange tick. Water and
  "soola ja pipart" have none. A line asked for by itself goes on even when it is "always have": it ran out
  (`POST /api/shopping { recipe, servings, line }`).
- **Made dishes in the week.** "Nädal" shows the home's "Tegin" days: a planned dish that was made gets
  "Tehtud", and a dish made on a day it was not planned shows as its own label, without the ✕
  (`GET /api/plan` returns them with `made`, `id: null` for unplanned ones).
- **Shop prices daily:** not built. Getting the data is a licence or scraping decision (the ostutark repo
  has the same question open as its task 017), so it is split into the Backlog as `030-dailyShopPrices.md`
  with what is known and the plan. A recipe already shows its price from the prices a home types in (024).
- Pantry rows translate the amount word "some", which the shopping list can now bring in.

**Files changed**

- Modified: `worker/shopping.ts`, `worker/plan.ts`, `worker/shopping.spec.ts`, `src/lib/shopping.ts`,
  `src/lib/plan.ts`, `src/lib/Ingredients.svelte`, `src/lib/DayDish.svelte`, `src/lib/PantryRow.svelte`,
  `src/lib/et.ts`, `src/routes/shopping/+page.svelte`, `src/routes/week/+page.svelte`, `README.md`,
  `package.json`, `package-lock.json` (0.21.0)
- Created: `doc/todo/030-dailyShopPrices.md` (Backlog follow-up)

**Verification**

- `npm run check`: 0 errors, 0 warnings
- `npm run lint`: clean
- `npm test`: 30 files, 162 tests pass. New specs: one line onto the list (also an always-have food; bad and
  foreign lines refused), basket to pantry (new pack, always kept, other home untouched, 401 logged out),
  made dishes in the week (planned and made, made only, other home sees none)
- `npm run build`: ok
- Looked at it: the real Worker on a local D1 with demo data, headless Chrome at 390 px and 1280 px. Recipe
  carts and the tick after a tap, basket button and its message, the pantry after the move, and the week
  with a planned-and-made and a made-only dish all look right.

**Deviations**

- The cart icon is the app's moving `shopping-cart`, the same one as "Lisa ostunimekirja". The icon set has
  no basket.
- The daily price feed is a Backlog follow-up, not built (see above).
- `src/routes/shopping/+page.svelte` is 222 lines (196 before), over the 200-line guideline. Splitting it
  was left out of this task.
