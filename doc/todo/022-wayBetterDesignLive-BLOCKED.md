> Run with: Sonnet 5.5 / medium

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

## Results

**Summary** — Deployed the 0.10.0 design to Cloudflare (`npm run deploy`, Worker version `0b34028f-a0de-4df4-ae1c-84703109ea26`). The live site's `start.BrZFJzlx.js` entry is the same one the local build produced, so it serves the new build. The WebKit check was **not done**: this runner is Linux without `swiftc`, and the Playwright WebKit in `~/.cache/ms-playwright/webkit-2370` will not start (missing `libWPEWebKit`, `libevent-2.1`, `libavif`, `libbacktrace`, no sudo to install them). `package-lock.json` was out of sync with `package.json` (`npm ci` failed on `@sveltejs/kit`), so `npm install` refreshed it.

**Files changed** — modified: `package-lock.json`, this task file.

**Verification** — `npm run deploy`: build + wrangler OK. Live HTML references the freshly built entry file. No visual check of the live login page, and no WebKit check.

**Acceptance criteria** (no section in the file; the three "Left to do" items)
- [ ] 1. WebKit check (list, recipe, week, shopping list; desktop and phone) — not done, needs a Mac or iPhone. Watch `Cover.svelte` (`transform` + inherited `--awake`), view transitions in `+layout.svelte`/`motion.css`, `cqi` titles in `Title.svelte`, and date and select fields.
- [x] 2. Deploy — done, see above.
- [ ] 3. Check live — the new build is served (entry hash matches); the login page design was not looked at in a browser.

**Deviations** — The WebKit check is left for a person. What I need from you: open https://food-recipes.food-1bb.workers.dev in Safari (Mac and iPhone) or run the Tauri app, then go through the items in step 1.
