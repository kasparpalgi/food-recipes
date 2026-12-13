> Run with: Opus 5.5 / high
> Machine: dell

# Suggest with AI

## Original Requirement

[NEVER REMOVE]

Suggest with AI what to cook depending ingreditents need to be consumed soon and what I all have or mostly have. From my list or checkbox to search internet, too. From internet also consider my taste a bit and let to edit the promt that goes always with every request and type for that specific search. Set my default prompt: I like Estonian, Armenian / Caucasian, mediterrian, Canarias, French, Italian, Greek, UK, Europe food. Sometimes little Asian but not at all African, Arabian. I like food where meat is not that dominant except grill meat. I also like quite a few vegetarian food although I'm not vegetarian.

_From Kanban card `2f101b20-f1e5-4606-978f-b498e3845b52`, moved to the agent list._

_GitHub issue #19 — end the commit subject with `(#19)`._

## Results

**Summary** — "What to cook?" is built and live at https://food-recipes.food-1bb.workers.dev/suggest. You get there from the button at the top of the Pantry page.

- **Use up:** your pantry foods show as buttons to tap. The ones that expire within 5 days are already selected.
- **This time:** a box for a wish that goes with this one search only, like "something light, under 30 minutes".
- **My taste:** your default text is filled in and sent with every suggestion. Edit it there; it saves as soon as you leave the box. Each person has their own taste, and everyone starts with yours as written (tidied up a little; you can edit it).
- **From your recipes:** the app ranks your recipes by what they use up and what is missing. This ranking is plain code, not AI. The AI then picks up to 5 and gives a reason for each. "Uses up" and "Missing" come from your ingredients, never from the AI. Salt, pepper, oil and sugar don't count as missing.
- **Search the web too** (the checkbox): the AI writes one web search. It reads the pages it finds and offers up to 3 full recipes, each with a picture, a reason and what is missing. "Import" opens the new-recipe form with that page already read in. Nothing is saved until you press Save.

**Files changed**

- Created: `migrations/0009_taste.sql`, `worker/suggest.ts`, `worker/stock.ts`, `worker/suggest.spec.ts`, `src/lib/suggest.ts`, `src/lib/Suggestion.svelte`, `src/routes/suggest/+page.svelte`
- Modified: `worker/index.ts`, `worker/ai-fill.ts` (exports `readPage`), `src/lib/index.ts`, `src/lib/et.ts`, `src/lib/Nav.svelte` (`/suggest` sits under the Pantry tab), `src/routes/pantry/+page.svelte` (the button), `src/routes/recipes/new/+page.svelte` (reads `?url=` at once), `README.md`, `package.json` 0.11.0 → 0.12.0

**Verification**

- `npm run all`: check, lint, 130/130 tests and build all pass. The 4 new tests cover the taste, the ranking, web results from opened pages only, and the login and AI errors.
- **Real Kimi, local, with your 24 recipes** and a pantry of koor and kukeseened (both expiring), kartulid, sibul and juust:
  - Your recipes only: 5 chanterelle dishes in 3–8 s, with sensible reasons in Estonian, or in English when the app is in English.
  - With the web: 14 s. It found 3 real recipe pages (perenaine.ee, tuuliretseptid.ee and a blog), all with pictures.
- **Live:** migration 0009 applied, deployed. Health is OK, `/suggest` loads, and `/api/suggest` asks for a login.
- **Not checked:** I did not look at the page in a browser. Two Chrome browsers are connected and choosing one needs a person, and this run was unattended. Please open the page once on a phone. I also did not test the Tauri app.

**Deviations and things to know**

- **One search per web suggestion:** the Kimi account allows about 3 calls a minute, and a web suggestion already uses 3. Two suggestions in a row can say "The AI is busy. Try again in a minute."
- **Missing foods can be overstated.** The pantry matches foods by name, so pantry "koor" doesn't count for a recipe's "vahukoor", and "juust" doesn't count for "riivjuust". The AI's reason usually mentions that you can substitute. I tried letting the AI trim the missing list, but Kimi left it unchanged, so I took that out again.
- Many of your recipes have no times yet (task 014), so most suggestions show no minutes.
- Ingredient roles (main / key flavour / basic) from `003` are still not built. Only salt, pepper, oil and sugar are treated as basics.
