> Run with: Sonnet 5.5 / medium
> Machine: mac

# Way better design: check in WebKit and deploy

## Original Requirement

[NEVER REMOVE]

**"Great handover, new to do task. Your session usage is 99% nothing is left."**

It continues `018`: **"USe the best available in the internet design skill and make it look much better. List view on bigger screens maybe 3-4 items in one row. Nice cards. Svelte scale in/out animations, other cool animations, animating icons like on tekdok app."**

## Where it stands

- The new design is finished, version 0.10.0. What was built and checked is in `doc/todo/018-wayBetterDesign-DONE.md`, how it is put together in the README under "Design".
- The live site still has the old design. The Worker code did not change and there is no new migration.
- Everything was checked in Chrome, nothing in WebKit, which iPhones and the Tauri window use.

## Left to do

1. **Check in WebKit:** list, recipe, week and shopping list, at desktop and phone width. Most likely to differ:
   - the drawings: `src/lib/Cover.svelte` moves parts of an SVG with `transform` and an inherited `--awake`
   - a label opening into its recipe: view transitions in `src/routes/+layout.svelte` and `src/routes/motion.css`
   - titles sized with `cqi` (`src/lib/Title.svelte`), date and select fields
2. **Deploy** as in the README: load `.env`, then `npm run deploy`.
3. **Check live:** https://food-recipes.food-1bb.workers.dev serves the new build and its login page has the new design.

## Good to know

- The next step was a small Swift program with a `WKWebView` that opens the local app and saves pictures. `swiftc` is on this Mac. Nothing of it is written yet.
- The login token is in `localStorage` under `session` (`src/lib/api.ts`), so a test page can be logged in by setting it.
- "Reduce motion" is on in this Mac's settings, so the app only fades here, on purpose. To see the animations, Chrome was set to emulate `prefers-reduced-motion: no-preference`. WebKit follows the Mac's setting.
- The local test servers and databases were temporary and are stopped. On an empty database sign-up needs no invitation.
