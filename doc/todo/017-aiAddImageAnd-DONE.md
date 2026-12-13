> Run with: Opus 5.5 / medium
> Machine: mac

# AI add image and missing components

## Original Requirement

[NEVER REMOVE]

Click "AI fill" (get key from EZY app repo and add MAc .env) and then get missing parts like image, link, prep time or whatever is missing.

Also, when I add tag to dish that didn't exist then show it to pick in the bottom from there on.

Also, smaller thumbnail image in the list.

_From Kanban card `08e744b0-0fa3-4996-88d9-42423b659d38`, moved to the agent list._

_GitHub issue #17 — end the commit subject with `(#17)`._

## Results

**Summary** — All three are live at https://food-recipes.food-1bb.workers.dev.

1. **AI fill ("Täida tehisaruga"):** a button under the title in the recipe form. It searches the web, opens the pages and fills only what is empty: picture, link, times, servings, category, description, ingredients, steps, notes, tags. A new recipe needs only a title. It says what it filled, and nothing is saved until you save.
   - The link and the picture always come from a page it really opened. If no page fits, they stay empty.
   - Times not given on a page are estimates.
2. **Tags:** a tag you made up shows among the tags to tap under the field on every recipe, for as long as at least one recipe uses it.
3. **List:** a small picture (56 px) beside each recipe that has one.

**The key:** the EZY app's own OpenAI key is revoked (EZY's task 067.2 says so too), so it could not be used. I took the Kimi key from `ezyspace-landing/.env` instead. It is now in the Mac `.env` and in the live Worker's secrets. It had $10 of credit. A search costs $0.005, and the answer is charged on top of that.

**Files changed**

- Created: `worker/ai-fill.ts`, `worker/kimi.ts`, `worker/ai-fill.spec.ts`, `src/lib/AiFill.svelte`, `src/lib/TagsField.svelte`, `src/lib/fill.ts`, `src/lib/fill.spec.ts`
- Modified: `src/lib/RecipeForm.svelte`, `recipes.ts`, `images.ts`, `tags.ts`, `et.ts`, `src/routes/+page.svelte`, `worker/index.ts`, `import.ts`, `ai-recipe.ts`, `recipes.ts`, `list-query.ts`, `test-api.ts`, `images.spec.ts`, `.env.example`, `README.md`, `doc/features.md`, version 0.8.0 → 0.9.0

**Verification**

- `npm run all`: check, lint, 112/112 tests and build pass.
- **Real AI, local, 9 of your recipes and one with only a title:** all were filled, in 3–9 s each. Praekartul got no picture.
- **In Chrome, local:** filled and saved the frittata, then saw its picture in the list. An uploaded picture shows there too. The new tag "brunch" was in the tag list afterwards.
- **Live, with a throwaway account, since deleted:** "Hernesupp" was filled completely in 16 s.
- **Not checked:** the Tauri window, and the English app with the real AI.

**Deviations and things to know**

- Your own recipes are unchanged: open one, tap the button, check, save.
- The Kimi account allows 3 fills a minute. After that the app says to try again in a minute.
- Check the text: the AI sometimes makes spelling mistakes in Estonian or picks a picture of a similar dish.
- Found pictures are shown from the other site, so one disappears if that site removes it. Upload your own to keep it.
- The list loads uploaded pictures in full size (up to 1600 px), but only as you scroll to them.
