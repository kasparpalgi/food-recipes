> Run with: Opus 5.5 / high
> Machine: mac

# Last changes deployed?

## Original Requirement

[NEVER REMOVE]

Remember to always deploy your changes, too. Also, when I add price to one item then all items containing that ingreditent shall have that price with tiny light gray font when price was fetwhed eg. 1a tagasi

_From Kanban card `4cd504b1-6d67-4133-8971-9f7c73bc0e69`, moved to the agent list._

_GitHub issue #37 — end the commit subject with `(#37)`._

## Results

**Summary**

- **Deploy.** Your last changes were *not* live: production still ran the code from before 035, and
  migration 0014 (step pictures, from 036) was not applied. Both are live now, with migration 0015, as
  Worker version `7f84d4ed`. Deploying is a step in every run from now on.
- **The site address is back to retsept.ezysmart.ee for now.** rets.ezysmart.ee does not resolve: the
  Cloudflare step from 035 was not done yet. With rets in place, mail links (password reset,
  invitations), canonical links and the sitemap would have pointed to a site that does not open. Once the
  domain is added to the `retsept` Worker, put rets.ezysmart.ee back in `SITE` (`src/lib/brand.ts`, which
  says so), `static/robots.txt` and the specs that name it. The rest of 035 stays open there.
- **A price counts for every food that contains it.** A food without its own price borrows that of the
  longest priced food in its key, from 5 letters: "tomat" prices "kirsstomat", "hakkliha" prices
  "seaveisehakkliha". Shorter keys don't carry over, because "sool" would price "soolakurk". A food's
  own price always wins. Opening the form on a borrowed price starts from it and saves the food's own.
  It works on the recipe page, in its total and on the shopping list.
- **When the price was set**, small and light gray under the price: "täna", "5 p tagasi", "2 k tagasi",
  "1 a tagasi" (English: today, 5 d ago…). Saved with every price change. The 13 prices that already
  existed count from the migration (16 Dec 2026), since their real times were never kept.

**Files changed**

- Created: `migrations/0015_price_time.sql`, `src/lib/prices.spec.ts`
- Modified: `worker/prices.ts`, `worker/prices.spec.ts`, `src/lib/cost.ts`, `src/lib/prices.ts`,
  `src/lib/PriceTag.svelte`, `src/lib/ShoppingRow.svelte`, `src/lib/Ingredients.svelte`,
  `src/routes/shopping/+page.svelte`, `src/lib/et.ts`, `src/lib/brand.ts`, `static/robots.txt`,
  `worker/mail.spec.ts`, `worker/visibility.spec.ts`, `README.md`, `package.json` 0.28.0

**Verification**

- `npm run all`: svelte-check 0 errors, lint clean, 37 files / 190 tests passed, build done
- `wrangler d1 migrations apply --remote`: 0014 and 0015 ✅; all 13 live prices have a time
- `npm run deploy`: live. On retsept.ezysmart.ee the front page has its new canonical head, the sitemap
  and robots.txt use retsept.ezysmart.ee, `/api/daily` answers, and `/api/prices` without a login says 401
- Not clicked through in a browser while logged in

**Deviations** — The site address went back from rets.ezysmart.ee to retsept.ezysmart.ee until the
domain exists (see above). "Contains" means the priced food's key is in the other food's key, and is at
least 5 letters long.
