> Run with: Opus 5.5 / high
> Machine: dell

# Search and filters: time, tags, equipment, stars, not made lately

## Original Requirement

[NEVER REMOVE]

> Run with: Sonnet 5.5 / medium

# Search and filters: time, tags, equipment, stars, not made lately

## Original Requirement

\[NEVER REMOVE\]

From `008-see001AndBuild`:

> Simple email/password auth and plan next few steps so we have basic recipes app like [mealie.io](http://mealie.io)

The filters come from `001-plan` (see `doc/features.md`).

Depends on: `009-recipes-crud-and-import-mine`.

## Implementation Plan

1. Tables: `ratings` (user, recipe, 1–5 stars), `cooked` (user, recipe, date).
2. On the recipe page: tap stars; "Made today" and "Made on…" buttons.
3. Filter bar on the list: word search, max prep time, max total time, tags, equipment (grill, oven, stove, air fryer, no cooking), min stars, "not made for X days". Filters live in the URL so a filter can be bookmarked.
4. Starter tags from `doc/features.md`: easy, healthy, unhealthy, light, filling, start the day before, freezes well, season.

## Acceptance criteria

- "Prep max 15 min" works on its own, and with "no oven".
- "Not made for 30 days" also lists dishes never made.
- A rating I give shows on the list straight away.

## Verification

Unit tests for the filter SQL builder; the criteria by hand.

NOTE: get some great design skill from internet and make a really nice looking out of the box not AI designed looking great design (shadcn, tailwind, svelte anumated icons, cool animations). 

*GitHub issue #10 — end the commit subject with* `(#10)`*.*

_From Kanban card `996a561f-6b13-486f-bbfb-a40873244ec9`, moved to the agent list._

_GitHub issue #10 — end the commit subject with `(#10)`._
