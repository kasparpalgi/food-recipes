> Run with: Opus 5.5 / medium
> Machine: mac

# Import a recipe from a URL

## Original Requirement

[NEVER REMOVE]

> Run with: Sonnet 5.5 / medium

# Import a recipe from a URL

## Original Requirement

\[NEVER REMOVE\]

From `008-see001AndBuild`:

> Simple email/password auth and plan next few steps so we have basic recipes app like [mealie.io](http://mealie.io)

Depends on: `009-recipes-crud-and-import-mine`.

## Implementation Plan

1. Paste a link. The Worker fetches the page and reads its schema.org `Recipe` JSON-LD (what Mealie does).
2. Pages without it: send the page text to AI and ask for the same fields. Needs an AI key as a Worker secret; only logged-in users may call it.
3. The result opens in the edit form from 009. Nothing is saved until I press Save.

From `001-plan`: only valio.ee, rimi.ee and tuuliretseptid.ee had JSON-LD among 12 Estonian sites, so step 2 matters. bengingi.com hands over a different dish than its page shows, hence the check before saving.

## Acceptance criteria

- A rimi.ee recipe imports with title, times, ingredients and steps, without AI.
- A site with no JSON-LD imports through AI.
- A link that is not a recipe says so.

## Verification

Import five links (three with JSON-LD, two without) and compare each with the page.

_From Kanban card `80f65f3b-2706-4cde-8f30-cd58f7882b30`, moved to the agent list._

_GitHub issue #11 — end the commit subject with `(#11)`._
