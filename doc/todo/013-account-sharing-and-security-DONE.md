> Run with: Opus 5.5 / medium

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

## Results

**Summary** — All five parts are live at https://food-recipes.food-1bb.workers.dev. The person icon next to "Add recipe" opens the new Account page.

- **Change password:** on the Account page. It asks for the current one and logs out your other devices.
- **Forgot password:** a link on the login page emails you a reset link that works once, for an hour. The page answers the same whether or not the email has an account. At most 3 links per account can be open at a time.
- **Sharing:** invite by email from the Account page. The link works once, for 7 days, and only for the invited address. Everyone in the household sees, rates, plans and shops each other's recipes. Only who added a recipe can edit or delete it.
- **Leaving:** "Leave" or "Remove" ends sharing both ways. Each person keeps the recipes they added.
- **Stars:** the filter has "Mine" and "Everyone's" (the household's average). A recipe page shows the others' stars too.
- **Login limit:** after 5 wrong passwords in a row for an email, logging in waits 15 minutes. A reset by email lifts it sooner.
- **Who may sign up (decided): invited people only.** Open signup would let strangers use up the free AI allowance and send mail from EZY's address. An empty database still takes its first account.

**Files changed**

- Created:
  - Database: `migrations/0006_household.sql`
  - Worker: `worker/access.ts` (who sees what), `password.ts` (login limit), `reset.ts`, `invite.ts`, `household.ts`, `mail.ts`
  - App: `src/lib/household.ts`, `Household.svelte`, `Field.svelte`, and the pages `account`, `join` and `reset` in `src/routes/`
  - Tests: `worker/auth.spec.ts`, `worker/household.spec.ts`
- Modified:
  - Worker: `auth.ts`, `index.ts`, `recipes.ts`, `list-query.ts`, `cooking.ts`, `plan.ts`, `shopping.ts`, `test-api.ts`, `list-query.spec.ts`
  - App: `auth.svelte.ts`, `filters.ts`, `filters.spec.ts`, `recipes.ts`, `index.ts`, `FilterBar.svelte`, the layout, and the home, login and recipe pages
  - Other: `scripts/import-recipes.ts` and `scripts/set-times.ts` (only your own recipes), `README.md`, version 0.6.1 → 0.7.0

**Verification**

- `npm run all`: check 0 errors, lint clean, 86/86 tests pass, build ok.
- **The three acceptance criteria** are Worker tests: the reset link works once and expires in an hour, a member sees my recipes and a stranger does not, the 6th try is refused with the right password.
- **By hand, two accounts in phone-size Chrome, local:** invite, join, rate, filter by everyone's stars, change password, leave, reset by email, join again with the existing account.
- **Live, with a throwaway account, since deleted:** signup without an invitation refused, login limit works, and Resend accepted an invitation and a reset mail to its test address.
- **Not checked:** a mail arriving in a real inbox (it may land in spam at first), and the Tauri window.

**Deviations and things to know**

- Mail comes from "Retseptid <noreply@ezysmart.cc>", as EZY's key is used. The key is a secret on the Worker. If EZY's key is changed, set it here too (see README).
- Someone can lock an email's login for 15 minutes by guessing wrong on purpose. Devices already logged in are not affected.
- The week plan, the shopping list and "made on" days are still each person's own.
