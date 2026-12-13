> Run with: Sonnet 5.5 / medium

# Add prep/cook times and equipment tags to my recipes

## Original Requirement

[NEVER REMOVE]

Follow-up from `010-search-filters-ratings-made-log`: the time filters skip recipes that have
no times, and only 5 of my 24 imported recipes have them. Equipment tags (grill, oven, stove,
air fryer, no cooking) are also missing on some.

## Implementation Plan

1. For each recipe in my account, propose prep and cook minutes and equipment tags from its
   steps and its file in `doc/recipes/`.
2. Show me the list to check, then save only what I approve (PUT `/api/recipes/:id`).

## Acceptance criteria

- "Prep max 15 min" and "no oven" give useful results on my real recipes.

_GitHub issue #14 — end the commit subject with `(#14)`._
