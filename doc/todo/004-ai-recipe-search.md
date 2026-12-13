> Run with: Sonnet 5.5 / medium

# AI finds new recipes with my filters

## Original Requirement

[NEVER REMOVE]

From `001-plan`:

> - Use AI to find recips with my filters

Depends on: "Pantry: expiry dates, key spices, always-have items" (same page, same filters).

## Implementation Plan

1. I pick max time, equipment, tags and foods to use up. AI searches the web and returns 3–5 recipes.
2. Each one shows its time, what I'd have to buy and the source link.
3. "Add" imports it into Mealie (`POST /api/recipes/create/url`, or Mealie's AI import when the page has no recipe data) and tags it "proovimata".

Rules:

- Only pages the AI really opened. A time that isn't on the page is shown as unknown, not guessed.
- Show the recipe before saving. bengingi.com handed over a different dish than its page shows.

## Acceptance criteria

- "Max 45 min, no oven, use up cream" gives at least 3 links that open and fit.
- "Add" saves the recipe with its ingredients and source link.
- When fewer than 3 fit, it says so instead of loosening the filters.

## Verification

Run three different filter sets, open every link and compare it with the filters.

_GitHub issue #4 — end the commit subject with `(#4)`._

## Update from 008

Mealie is out: the app is our own (SvelteKit + Worker + D1). Read "Mealie" above as our own recipes tables from `009`; keep the pantry, roles and imports in D1, not in Mealie's `extras` or API.
