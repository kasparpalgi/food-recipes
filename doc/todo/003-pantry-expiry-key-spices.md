> Run with: Opus 5.5 / high

# Pantry: expiry dates, key spices, always-have items

## Original Requirement

[NEVER REMOVE]

From `001-plan`:

> - Pret time
> - Enter what components I have and utilise max of them (set expire date to componentss) - use AI to know what components could be missing and what are just eg. salt, pepper, etc. But some foods may have important spice, too that is important. Some components i can mark if over - must buy - want always to have.

Depends on: "Set up Mealie with my recipes".

## Analysis

Mealie only knows "on hand: yes or no", and every missing ingredient counts the same. But it keeps extra data on foods and recipes (tested), so this needs no database of its own.

## Implementation Plan

One small phone page in this repo, on top of Mealie's API:

1. **Pantry:** tick what I have and set an expiry date. Kept on the Mealie food: `extras.expires`, `extras.always_have`.
2. **Roles:** AI marks each ingredient once per recipe as main, key flavour or basic, and I can correct it. Kept in the recipe's `extras`.
3. **What can I cook:** first what uses up food that expires soonest, then what uses most of my pantry, then fewest missing. Missing basics are shown but don't count. Filters: prep time, total time, equipment, stars, not made for X days.
4. **Ran out:** one tap takes it out of the pantry. Always-have items go on the shopping list.

Found while testing v3.32.0:

- On hand = the household's slug in the food's `householdsWithIngredientFood`. Send the whole food back on `PUT`.
- `extras` held JSON fine when stored as a string.
- `prep_time_seconds <= 900` works in the API's `queryFilter`, although Mealie's own filter menu doesn't offer it.
- Mealie's own finder ignores the pantry until you pick at least one food.

## Acceptance criteria

- Cream that expires in 2 days puts chanterelle sauce above fried potatoes.
- Pickled chanterelles without juniper say "missing: juniper (key flavour)". A dish that lacks only salt counts as ready.
- "Ran out" on an always-have item puts it on the shopping list.
- "Prep max 15 min" works on its own.

## Verification

Unit tests for the ranking, then the four criteria by hand on a phone.

_GitHub issue #3 — end the commit subject with `(#3)`._

## Update from 008

Mealie is out: the app is our own (SvelteKit + Worker + D1). Read "Mealie" above as our own recipes tables from `009`; keep the pantry, roles and imports in D1, not in Mealie's `extras` or API.

## Update from 015

The pantry itself is built: the Pantry page (`worker/pantry.ts`, table `pantry`), with best-before dates and "always have". Always-have foods stay off the shopping list when a recipe is added. Still to do here: ingredient roles (point 2), "what can I cook" (3), and putting an always-have food on the shopping list when it runs out (4).
