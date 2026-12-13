> Run with: Opus 5.5 / high
> Machine: mac

# New tasks

## Original Requirement

[NEVER REMOVE]

1. Add categories (the recipes that were under folders that's the category for kukeseen for sure but not sure if other folders categories or tag better choice - make the best decision and implement)
2. Make it possible to also upload images and when removed then delete from R2 S3 storage see .env
3. Make it possible to add more than one URL to links and also comment to each link
4. Make it possible to add ingreditents I have and mark them as "always" that I always have and set expire date so must consume soon.
5. Make all possible to have either Estonian or English (default Estonian. Multilang.

_From Kanban card `246b9f2a-6a13-4ec9-8595-985f438c7697`, moved to the agent list._

_GitHub issue #15 — end the commit subject with `(#15)`._

## Results

**Summary** — All five are live at https://food-recipes.food-1bb.workers.dev. The app now opens in Estonian.

1. **Categories:** a recipe has one category. The 16 recipes from the `kukeseen` folder are in "Kukeseened", which replaces their tag "chanterelles". Tap a category above the list to see only its recipes. Type a new category name in the recipe form to create one.
   - **The other folders stay tags:** `marineeritud` sits inside `kukeseen`, so those recipes have the category "Kukeseened" and the tag "marineeritud". `side` and `sell-junk` had one recipe each, so a category of their own would be nearly empty. The 8 recipes outside `kukeseen` have no category yet.
2. **Pictures:** add up to 10 per recipe in the form. Removing a picture and saving deletes it from R2, and so does deleting the recipe. Photos are shrunk to 1600 px on your device, which also drops their location data.
3. **Links:** up to 20 per recipe, each with a comment. Your 14 source links moved over.
4. **Pantry:** the new tab "Sahver". Add a food with an amount, a best-before date and "Alati olemas" (always have). Food with 5 days or less left moves to "Kasuta varsti ära" at the top. What you always have stays off the shopping list when you add a recipe; typing it there yourself still works.
5. **Estonian and English:** every screen, message and email, with Estonian as the default. Switch on the account or login page; each device remembers its own choice. Known tags show in the chosen language and can be typed in either.

**Not done:** the recipes' own text, category names and food names stay in the language they were written in. Follow-up: `019-recipes-in-both-languages.md`.

**Files changed**

- Created:
  - Database: `migrations/0007_category_links_images_pantry.sql`
  - Worker: `worker/images.ts`, `pantry.ts`, with specs
  - Language: `src/lib/et.ts` (the Estonian texts), `i18n.ts`, `lang.svelte.ts`, `tags.ts`, `LangPick.svelte`, `i18n.spec.ts`
  - App: `src/lib/images.ts`, `pantry.ts`, `Categories.svelte`, `ImagesField.svelte`, `LinksField.svelte`, `PantryRow.svelte`, `src/routes/pantry/`
- Modified: every page and most components (texts), the recipe, import, shopping and mail parts of the Worker, `wrangler.jsonc` (R2 binding), `scripts/my-recipes.json`, `README.md`, `doc/features.md`, `003` (what is left of it), version 0.7.0 → 0.8.0

**Verification**

- `npm run all`: check 0 errors, lint clean, 105/105 tests pass, build ok. One test fails if a text has no Estonian.
- **Migration:** tried on a copy of the live data first. Live now has the same 24 recipes and 14 links, 16 recipes in "Kukeseened".
- **By hand in phone-size Chrome, local:** category, two links with comments, two pictures added and one removed, pantry, shopping list without the always-have foods, all main screens in both languages.
- **Live, with a throwaway account, since deleted:** a removed picture and a deleted recipe's picture were both gone from R2.
- **Not checked:** a real phone photo (HEIC included), the new emails in an inbox, and the Tauri window.

**Deviations and things to know**

- The app reaches R2 through Cloudflare's own binding, so the R2 keys in `.env` are not used.
- Pictures open without a login for anyone who has the exact address, which can't be guessed. An `<img>` can't send a login.
- The pantry is each person's own, like the shopping list.
- Also fixed: a long address in a recipe's notes made the page wider than the phone.
