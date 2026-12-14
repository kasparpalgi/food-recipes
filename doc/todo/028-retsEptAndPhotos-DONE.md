> Run with: Opus 5.5 / medium

# Rets Ept name and slogan; photos on the login page

## Original Requirement

[NEVER REMOVE]

Use slogan "Retsilt maitsev" and name "Rets Ept" also in login page and where applicable.

Login page has in the top ugly childish drawings. Photos of 5* rated dishes would be better and maybe slowly moving from left to right.

_GitHub issue #28 — end the commit subject with `(#28)`._

## Results

**Summary**

1. **Name "Rets Ept", slogan "Retsilt maitsev"**:
   - Login page header (logo, name and slogan, and the same on the sign-up and reset pages)
   - Tab titles: login pages `Logi sisse · Rets Ept`, the list `Rets Ept · Retseptid`
   - Email sender `Rets Ept <noreply@…>`, plus the invite and password-reset emails
   - Tauri app name and window title
   - `application-name` / `apple-mobile-web-app-title` (the name on a phone's home screen)
   - README

   The words live in `src/lib/brand.ts`. They stay Estonian in English too: they are a brand.
2. **Logo wordmark back to "RETS EPT"** (`static/logo.svg`), as the generator drew it. #27 had closed the gap. The slogan was already on it.
3. **Photos instead of drawings on the login page.** The labels with drawings are gone.
   - The panel now shows photos of the dishes everyone rated 5★, drifting slowly left to right:
     one row on a phone, three beside the form on a computer, each at its own speed.
     With "reduce motion" on, they stand still. With fewer than 3 photos it shows the logo on navy.
   - The photos come from a new public `GET /api/showcase` (`worker/showcase.ts`): up to 16 random
     `image_url`s of recipes whose lowest rating is 5.
   - **Only the photos from the recipe's source site, never uploaded pictures.** The login page is
     public, and an uploaded picture is private: its random key is all that guards it. Live, 22 of
     the 23 five-star recipes have a source photo, so the strip is full.
   - Photos load with `referrerpolicy="no-referrer"`, so a site that blocks hotlinking still serves
     them. One that fails to load is hidden.

**Files changed**
- Created: `src/lib/brand.ts`, `src/lib/Showcase.svelte`, `worker/showcase.ts`, `worker/showcase.spec.ts`
- Modified: `src/lib/Front.svelte`, `src/lib/index.ts`, `src/routes/+page.svelte`, `src/lib/et.ts`,
  `worker/index.ts`, `worker/mail.ts`, `worker/invite.ts`, `worker/reset.ts`, `static/logo.svg`,
  `src/app.html`, `src-tauri/tauri.conf.json`, `README.md`, `package.json` 0.20.0

**Verification**
- `npm run all`: svelte-check 0 errors / 0 warnings, lint clean, tests pass (new: the showcase lists
  only all-5★ recipes' web photos, with no login), build done
- `wrangler dev` with a local D1 seeded with the live 5★ photo URLs: screenshots of /login at
  1280 px and 390 px show the photo rows and the new header. The logo was rendered in Chrome and reads RETS EPT

**Deviations**
- Uploaded pictures are not shown, only source-site photos (see 3).
- The other tab titles (week plan, shopping list…) keep just their own name.
