> Run with: Opus 5.5 / medium

# Recipes themselves in Estonian and English

## Original Requirement

[NEVER REMOVE]

Follow-up from `015-newTasks`:

> Make all possible to have either Estonian or English (default Estonian. Multilang.

`015` did the app: every screen, message, email and the known tags. A recipe's own text (title, ingredients, steps, notes), category names and the food names on the shopping list still show in the language they were written in.

## Implementation Plan

1. Try Workers AI on three of my recipes first. If its Estonian is not good enough to cook from, stop and say so.
2. Translate a recipe when it is first opened in the other language, and keep the result. Always show that it is a translation, with a tap to the original.
3. Editing the original drops its translation. Amounts and units are copied, never translated.
4. Show shopping list and pantry foods by the app's language: `worker/food-names.ts` already has both names.

## Acceptance criteria

- Bigos reads well in English and khachapuri in Estonian, with the same amounts as the original.
- The second opening is instant, with no AI call.

_GitHub issue #20 — end the commit subject with `(#20)`._

_From Kanban card `3c0ce58c-9492-4b8a-92fe-a6341ffac30c`, moved to the agent list._
