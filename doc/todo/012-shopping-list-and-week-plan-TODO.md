> Run with: Opus 5.5 / medium
> Machine: mac

# Shopping list and week plan

## Original Requirement

[NEVER REMOVE]

> Run with: Sonnet 5.5 / medium

# Shopping list and week plan

## Original Requirement

\[NEVER REMOVE\]

From `008-see001AndBuild`:

> Simple email/password auth and plan next few steps so we have basic recipes app like [mealie.io](http://mealie.io)

Depends on: `009-recipes-crud-and-import-mine`.

## Implementation Plan

1. Shopping list: items with a tick box, add by hand, "add ingredients" from a recipe (scaled to servings, same food merged).
2. Week plan: put recipes on days; "add the week to the list".
3. Later, the pantry (`003`) takes out what is at home.

## Acceptance criteria

- Two recipes with onion give one "onion" line with the sum.
- Ticked items move to the bottom and a "clear ticked" button removes them.
- The list works on the phone in the shop with one hand.

## Verification

Unit test for merging ingredients; one real shop run on a phone.

*GitHub issue #12 — end the commit subject with* `(#12)`*.*

_From Kanban card `7d41a834-41ee-412b-be7f-07114eda3e10`, moved to the agent list._

_GitHub issue #12 — end the commit subject with `(#12)`._
