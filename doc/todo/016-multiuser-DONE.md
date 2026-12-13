> Run with: Opus 5.5 / high
> Machine: tservo

# Multiuser

## Original Requirement

[NEVER REMOVE]

Add users who see and we share recipes with and everything. Family basically. Share only one home as possible to have multiple homes that are shared with different people. Then can filter eg. recipes that none of the users have rated below 5, 4, 3, 2 (if not rated by everybody important or not checkbox).

_From Kanban card `d6c9ec1d-ee0b-45d3-96cb-85fb8bfd06ae`, moved to the agent list._

_GitHub issue #16 — end the commit subject with `(#16)`._

## Results

**Summary** — Live at https://food-recipes.food-1bb.workers.dev (0.11.0). You can have several homes, each shared with different people.

- **Homes:** the account page lists your homes and makes new ones. Your current one is named after your email; "Muuda nime" renames it. With two or more homes, a picker at the top of the page switches between them. Each device remembers its own choice.
- **Shared in a home:** its recipes, week plan, shopping list, pantry and "made on" days. Until now the plan, the lists and the days were each person's own. Stars stay personal.
- **Recipes in several homes:** tick "Ka nendes kodudes" in the recipe form, or add all your recipes to a home with one button on the account page. Only who added a recipe can change it.
- **Inviting:** an invitation is to the home you have open. Joining no longer ends sharing with anyone else.
- **Leaving:** you take the recipes you added along. Ones that were only in that home go to a home only you are in, never to one other people see.
- **Filter:** pick the stars, then "Kõigi": nobody in the home has rated the recipe below that. The checkbox "Ainult siis, kui kõik on hinnanud" also leaves out recipes somebody has not rated yet. "Minu" and "Keskmine" work as before.

**Files changed**

- Created: `migrations/0008_homes.sql`, `worker/homes.ts`, `worker/homes.spec.ts`, `worker/migrate-homes.spec.ts`, `src/lib/home.ts`, `HomeName.svelte`, `HomePick.svelte`, `Homes.svelte`, `HomesField.svelte`
- Renamed: `src/lib/household.ts` → `household.svelte.ts`
- Modified, Worker: `access.ts` (who sees what), `auth.ts`, `household.ts`, `invite.ts`, `recipes.ts`, `list-query.ts`, `cooking.ts`, `plan.ts`, `shopping.ts`, `pantry.ts`, `ai-fill.ts`, `index.ts`, `test-api.ts` and the specs
- Modified, app: `Household`, `FilterPanel`, `Nav`, `RecipeForm`, `filters.ts`, `recipes.ts`, `api.ts`, `auth.svelte.ts`, `et.ts`, `index.ts`, the layout, home, account and join pages
- Other: `README.md`, `doc/features.md`, version 0.10.0 → 0.11.0

**Verification**

- `npm run all`: check 0 errors, lint clean, 126/126 tests pass, build ok.
- **In Chromium, local, two accounts:** invite, join as a new and as an existing account, rate, both kinds of the filter, second home, switching, recipe in two homes, shared shopping list, leaving. The list, shopping and account pages don't overflow at 320, 768, 1024 and 1280 px.
- **Live:** the migration was first run on a copy of the live data. All 24 recipes, 9 ratings and 4 pantry items are still there. Homes, adding a recipe and the filter answered correctly for a throwaway account, since deleted.
- **Not checked:** a real invitation email, Safari/iPhone and the Tauri window.

**Deviations and things to know**

- A recipe nobody has rated passes "Kõigi" unless the checkbox is on, as nobody has rated it below.
- The picker is hidden on recipe pages, so that switching does not lose a half-written recipe.
- Deleting a home only you are in also deletes its plan, shopping list and pantry. Your last home can't be deleted.
