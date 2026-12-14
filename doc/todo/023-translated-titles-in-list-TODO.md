> Run with: Sonnet 5 / medium

# Translated titles in the recipe list, and category chips

## Original Requirement

[NEVER REMOVE]

Follow-up from `020-recipes-in-both-languages`:

> Make all possible to have either Estonian or English (default Estonian. Multilang.

`020` translates a recipe when it is opened, keeps it in `translations`, and shows the
shopping list and pantry by the app's language. Still in the language they were written in:

- recipe titles on the list page (and the week plan, suggestions), even once a translation is kept;
- the category chips above the list (the filter must keep using the original name).

## Implementation Plan

1. List query: `LEFT JOIN translations` for the app's language and show its title when there is one.
2. Category chips: show a kept translated name, filter by the original.
3. Maybe: translate in the background after a recipe is saved, so even the first opening is instant. Kimi allows one call at a time, so a queue would be needed.

_GitHub issue #23 — end the commit subject with `(#23)`._

_From Kanban card `df7c7bfe-661a-4f53-b03c-386d4d9fdbf6`, moved to the agent list._
