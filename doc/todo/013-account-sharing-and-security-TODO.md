> Run with: Opus 5.5 / medium
> Machine: karel

# Account: change password, reset by email, share with family, login limits

## Original Requirement

[NEVER REMOVE]

> Run with: Sonnet 5.5 / medium

# Account: change password, reset by email, share with family, login limits

## Original Requirement

\[NEVER REMOVE\]

Note: Use keys and Resend from EZY app.

From `008-see001AndBuild`:

> Simple email/password auth and plan next few steps so we have basic recipes app like [mealie.io](http://mealie.io)

From `001-plan`: "Rating in 5 stars by me only or other users, too who I share with".

Depends on: `009-recipes-crud-and-import-mine`.

## Implementation Plan

1. Change password (logs out other devices).
2. Forgot password: one-time link by email. Needs an email sender (Cloudflare Email Routing or Resend); you pick.
3. Household: invite by email; members see and rate each other's recipes. Filter "stars: mine / everyone's".
4. Login limit: after 5 wrong passwords for one email, wait 15 minutes.
5. Decide whether anyone may sign up, or only invited people. Today signup is open.

## Acceptance criteria

- A reset link works once and expires in 1 hour.
- An invited member sees my recipes; a stranger does not.
- The 6th wrong password in a row is refused even with the right one.

## Verification

Worker tests for the limit and the reset link; invite flow by hand with two accounts.

*GitHub issue #13 — end the commit subject with* `(#13)`*.*

_From Kanban card `f8943624-e760-484c-9cb7-1d2204445fce`, moved to the agent list._

_GitHub issue #13 — end the commit subject with `(#13)`._
