> Run with: Opus 5.5 / medium
> Machine: mac

# Add cost to components

## Original Requirement

[NEVER REMOVE]

Also, from what shop. Add all shops there: Lidl, Maxima, Grossi, A1000, Rimi, Coop, Selver, Turuhoone (in this order). 

For my other home: Dino, Mercadona, Fruteria, SPAR

_From Kanban card `b077525c-eda2-4fb4-a23f-a5ec2d747c9a`, moved to the agent list._

_GitHub issue #24 — end the commit subject with `(#24)`._

## Results

**Summary** — Every ingredient can have a price and a shop. "Components" was read as the ingredients of a recipe.

- **On a recipe:** "Lisa hind" beside an ingredient opens a small form: shop, price in euros, and the amount that price is for ("1 kg", "10"). The line then shows its cost and shop, and the sum for the chosen servings is under the list. A price belongs to the food, so every recipe with onion uses the same one.
- **On the shopping list:** each line shows its shop and cost, and the top shows the sum of what is left to buy.
- **Shops:** Lidl, Maxima, Grossi, A1000, Rimi, Coop, Selver, Turuhoone, in this order. The other set is Dino, Mercadona, Fruteria, SPAR. Each home picks its set on the account page ("Poed").
- **To do by you:** every home starts with the Estonian shops. Open the other home and pick the Dino set once.
- Prices are kept per home and everyone in it can change them. One food has one shop and one price.

**Files changed**

- Created: `migrations/0011_prices.sql`, `worker/prices.ts`, `worker/prices.spec.ts`, `src/lib/cost.ts`, `src/lib/cost.spec.ts`, `src/lib/prices.ts`, `src/lib/shops.ts`, `PriceForm.svelte`, `PriceTag.svelte`, `HomeShops.svelte`
- Modified: `worker/index.ts`, `worker/household.ts`, `worker/recipes.ts`, `worker/recipes.spec.ts`, `worker/list-query.spec.ts`, `src/lib/amounts.ts`, `recipes.ts`, `homes-state.svelte.ts`, `et.ts`, `index.ts`, `Ingredients.svelte`, `ShoppingRow.svelte`, `Household.svelte`, the shopping page, `README.md`
- Version 0.15.0 → 0.16.0

**Verification**

- `npm run all`: check 0 errors, lint clean, 144/144 tests pass, build ok.
- In Chromium on a local Worker (375 px, and the recipe also at 1280 px): added prices, a refused price, changed servings, shopping list, switched the home's shops. No sideways overflow. Three small style fixes made after that (label text, select colour, digit spacing) were not looked at again.
- **Not live.** Not deployed. Run `npm run db:migrate` first, then `npm run deploy`.
- Not checked: Safari/iPhone and the Tauri window.

**Deviations and things to know**

- The task file had no plan, so the design is mine.
- A cost needs the same kind of unit: "2 sibulat" can't be counted from a price per kg. Such lines show the price itself and are counted in "Arvestamata". Spoons are counted from a price per litre.
- "soola ja pipart" on one line is two foods, so it gets no price.
