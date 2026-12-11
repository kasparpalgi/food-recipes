> Run with: Sonnet 5.5 / medium

# Set up Mealie with my recipes

## Original Requirement

[NEVER REMOVE]

From `001-plan`:

> - All my receipts
> - Tags (think what eg. grill and oven for sure as can't do it always , then easy, healthy/unhealthy and light)
> - Import recips from URL
> - AI enter recipe to my menu

## Needs you first

- **Where it runs:** a Docker host your phone can reach. It used about 260 MB of memory, the image is 1.1 GB.
- **AI key:** OpenAI, or any provider with an OpenAI-compatible API. It must read images, and audio too if you want recipes from videos. It goes into Mealie's group settings, never into this repo.
- **Who shares it with you:** they get accounts in your household.

## Implementation Plan

1. Run `ghcr.io/mealie-recipes/mealie` v3.32.0 or newer: data volume on `/app/data`, `BASE_URL` set, sign-up off, default password changed, daily backup.
2. Load the 23 recipes in this repo through the API. Skip the stubs (`sell-junk/`, `side/klopitud-kurgisalat.md`).
   - Foods in base form ("sibul", not "sibulat"), amounts in metric.
   - Prep and cook time. Most files have none: estimate, and tag those "aeg hinnanguline".
   - Waiting (bigos 2 days, kebab overnight) isn't cooking time: tag "alusta eelmisel päeval".
3. Grill, ahi and pliit become Mealie *tools*. The rest are tags, see `doc/features.md`.
4. Mark salt, pepper, sugar, flour and oil as on hand.

Found while testing v3.32.0:

- Create with `POST /api/recipes`, then `PUT /api/recipes/{slug}` with foods, units and tools that already exist.
- "Last made" is kept per household: `PATCH /api/recipes/{slug}/last-made`, read it from `/api/households/self/recipes/{slug}`.
- A site without recipe data doesn't fail. Mealie saves a recipe with a title and nothing useful in it.

## Acceptance criteria

- Opens on my phone, sign-up is closed and the default login doesn't work.
- 23 recipes, each with linked foods, times and tags.
- "Max 40 min, no oven" shows only dishes that fit.
- https://nami-nami.ee/retsept/5375/eestiparane_seljanka imports with its ingredients (needs the AI key).

## Verification

Count the recipes through the API, compare three with their files, run the filter on a phone and import the link above.

_GitHub issue #2 — end the commit subject with `(#2)`._
