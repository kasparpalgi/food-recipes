> Run with: Opus 5.5 / medium
> Machine: dell

# Google search console

## Original Requirement

[NEVER REMOVE]

Recipes structured data issues detected in [retsept.ezysmart.ee](http://retsept.ezysmart.ee)

To the owner of [retsept.ezysmart.ee](http://retsept.ezysmart.ee):

Search Console has identified that your site is affected by 16 Recipes structured data issue(s). The following issues were found on your site.

## **Top critical issues\***

Missing field 'image'

\**Critical issues* prevent your page or feature from appearing in Search results.

## **Top non-critical issues‡**

Missing field 'aggregateRating'

Missing field 'author'

Missing field 'video'

Missing field 'recipeCuisine'

Missing field 'nutrition'

_From Kanban card `14472249-d5ec-434c-ac0e-e510635375f3`, moved to the agent list._

_GitHub issue #39 — end the commit subject with `(#39)`._

## Results

**Summary** — The schema.org Recipe that the Worker writes into a public recipe's `<head>` now
always has `image` (the critical issue) and an `author`:

- `image` lists every picture of the dish: main ones first (uploaded, `image_url`, linked
  pictures), then step pictures. A recipe with no picture at all gets the site picture
  (`/og.png`), so it is not dropped from Recipe results. The link preview (`og:image`) now also
  uses a step picture before falling back to the site picture.
- `author` is the site, `{"@type":"Organization","name":"Rets Ept"}`: recipes don't publish who
  added them (public.ts strips the owner on purpose), so naming a person would leak it.

Left out on purpose (non-critical, and there is no honest data for them):

- `aggregateRating`: guests aren't shown any stars, and Google requires rating markup to match
  what the page shows. Showing averaged stars on public recipes would be a feature of its own.
- `video`, `nutrition`, `recipeCuisine`: recipes have no such fields; making them up breaks
  Google's structured-data rules.

After deploy, use "Validate fix" in Search Console for the "Missing field 'image'" issue.

**Files changed** — modified `worker/head.ts`, `worker/visibility.spec.ts`, `package.json`,
`package-lock.json` (0.29.0 → 0.29.1)

**Verification** — `npm test` 194/194 passed; `npm run check` 0 errors; prettier and eslint clean.

**Deviations** — Only the critical issue and `author` were fixed; the other four non-critical
warnings are left as they are, for the reasons above.
