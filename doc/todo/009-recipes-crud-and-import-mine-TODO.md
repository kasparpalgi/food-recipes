> Run with: Opus 5.5 / high
> Machine: dell

# Recipes: add, view, edit, and my 28 recipes in

## Original Requirement

[NEVER REMOVE]

> Run with: Opus 5.5 / high

# Recipes: add, view, edit, and my 28 recipes in

## Original Requirement

\[NEVER REMOVE\]

From `008-see001AndBuild`:

> Simple email/password auth and plan next few steps so we have basic recipes app like [mealie.io](http://mealie.io)

## Implementation Plan

1. D1 tables: `recipes` (owner, title, description, servings, prep/cook minutes, source URL, image URL, steps as text, created/updated), `ingredients` (recipe, position, amount, unit, food, note), `tags` + `recipe_tags`. Every query filters by the logged-in user (`currentUser` in `worker/auth.ts`).
2. Worker: list, get, create, update, delete under `/api/recipes`.
3. Pages: list (title, time, tags), recipe view (big text, ingredients scale with servings), one edit form for add and edit.
4. A one-off script reads `doc/recipes/**/*.md` into the account. The files are free text in Estonian, so it uses AI to split them into ingredients and steps; check every result before saving.

## Acceptance criteria

- I add a recipe on the phone, edit it, and see it after logging in on another device.
- Another account cannot see or change my recipes (API returns 404).
- All 28 markdown recipes are in, each with ingredients, steps and source link where the file had one.

## Verification

Worker tests for the ownership checks; the three criteria by hand.

*GitHub issue #9 — end the commit subject with* `(#9)`*.*

_From Kanban card `15a72ed8-bf26-4573-bafa-d6bf519d2239`, moved to the agent list._

_GitHub issue #9 — end the commit subject with `(#9)`._
