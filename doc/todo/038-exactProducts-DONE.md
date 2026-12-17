> Run with: Opus 5.5 / medium

# Exact products

## Original Requirement

[NEVER REMOVE]

Make it possible to add exact product name to the product group. Eg, Mozarella ATHENS. But under mozarella can and other brands. They will be same mozarella. 

Also from shopping basket must be able just to delete items.

_From Kanban card `d124afc4-cd47-4d7c-a8b4-1b7e5a060464`, moved to the agent list._

_GitHub issue #38 — end the commit subject with `(#38)`._

## Results

**Summary**

- **Exact product for a food.** The price form (tap a price beside an ingredient) has a new first
  field, "Täpne toode": write "Athens" under mozzarella. The food stays the group: every recipe with
  mozzarella, whatever brand it names or none, uses it, and the shopping line still says mozzarella. The
  product shows in gray before the shop, "Athens · Rimi", beside the ingredient and on the shopping list.
  The field is free text, so "Athens või Galbani" works too. A product can be saved without a price.
  A food that borrows another's price ("pühvlimozzarella" from "mozzarella") gets the price but not the
  product name.
- **Delete one line from the shopping list.** Every line, whether bought or not, has a small ✕ at its end
  that removes it from the list (`DELETE /api/shopping/:id`, this home's lines only). "Eemalda (n)" for
  everything in the basket stays.
- Deployed: migration 0016 applied to the remote D1, Worker version `87678a75`.

**Files changed**

- Created: `migrations/0016_product.sql`
- Modified: `worker/prices.ts`, `worker/prices.spec.ts`, `worker/shopping.ts`, `worker/shopping.spec.ts`,
  `src/lib/cost.ts`, `src/lib/prices.ts`, `src/lib/prices.spec.ts`, `src/lib/PriceForm.svelte`,
  `src/lib/PriceTag.svelte`, `src/lib/ShoppingRow.svelte`, `src/lib/shopping.ts`, `src/lib/et.ts`,
  `src/routes/shopping/+page.svelte`, `package.json` 0.29.0, `package-lock.json` (was out of sync with
  package.json, so `npm ci` failed; fixed by running `npm install`)

**Verification**

- `npm run all` passed: svelte-check, lint, tests (new: the product is kept alone or with a price, a
  borrowed price has no product, deleting one line works for my list only) and the build
- `wrangler d1 migrations apply --remote`: 0016 ✅. `npm run deploy`: live. Without a login,
  `/api/prices` and `DELETE /api/shopping/1` return 401 on retsept.ezysmart.ee
- Not clicked through in a browser while logged in

**Deviations** — One exact product per food per home, stored with its price. Each brand does not get
its own price. If you want the shopping list to compare brands, that is a separate task.
