> Run with: Opus 5.5 / high
> Machine: karel

# Better branding

## Original Requirement

[NEVER REMOVE]

Too much different colors so be like a senior designer and make it just look good w/o too much different colors. There are plenty websites that generate colors that go together with color you say. See /static/new-logo - I generated it with free logo generator so the bigger version is watermarket you shall remove.

Also on Mac Chrome Cloudfare open so make the domain easier to remember: retsept.ezysmart.ee

_From Kanban card `6191af68-b493-45c3-b36f-862a92617512`, moved to the agent list._

_GitHub issue #27 — end the commit subject with `(#27)`._

## Results

**Summary**

1. **Two colors, from the logo: navy `#232F3E` and orange `#FF9900`** (your `colors.txt`). The
   recipe labels had seven inks (pink, butter, yellow, sky, green, red, blue), plus a blue logo
   tile, a green-grey "forest" set of neutrals and a blue focus ring. Now:
   - labels are **navy, cream or mist** (a pale orange and a pale navy). Pots and lids on them are
     navy or orange
   - **orange is only for what stands out**: the open tab, today in the week, a ticked item, the
     filter count, pots on a dark label. I tried full-orange labels too: three of them side by side
     shouted louder than anything else on the page, so orange stays an accent
   - neutrals are cool greys taken from the navy. Text, buttons and the focus ring are navy. Red is
     left only for errors
   - the drawings' outlines and paper follow the navy. Food keeps its own colors (salad green,
     beetroot, fish), small enough that it reads as food, not as more brand colors
2. **Logo without the watermark.** I traced the logo into vector shapes. Only the orange and white
   are kept, so the faint "turbologo" pattern is gone. The generator had put a gap in the wordmark
   ("RETS EPT"), which I closed to **RETSEPT**. The full logo is `static/logo.svg`. The icon (the
   fork ring, orange on a navy tile) is the browser tab icon, the logo in the top bar and on the
   login page, and the Tauri app icons. I deleted `static/new-logo/` (it served the watermarked PNG;
   it is still in git history).
3. **https://retsept.ezysmart.ee** opens the app. The ezysmart.ee zone is in the *Ezysmart.ee*
   Cloudflare account and the app is in the *Food* account. Cloudflare can't attach a domain from
   another account, and a CNAME to another account's workers.dev fails (error 1014). So in your
   Chrome I made a Worker **`retsept`** in the Ezysmart.ee account, with the custom domain
   `retsept.ezysmart.ee`. It passes every request on to `food-recipes.food-1bb.workers.dev`, one line
   of code. Mail links (password reset, invitations) now go to retsept.ezysmart.ee
   (`worker/mail.ts`). The old workers.dev address still works.
   - **You have to log in once on the new address.** The login is kept per site.
   - If it doesn't open yet: this network's DNS cached "no such name" before the domain existed. That
     clears within 30 minutes of 22:47 (the zone's negative TTL is 1800 s). 1.1.1.1, 8.8.8.8 and
     9.9.9.9 already resolve it.

**Files changed**
- Created: `static/logo.svg`, `worker/mail.spec.ts`
- Modified: `src/routes/layout.css` (palette, inks), `src/lib/cover.ts` + `cover.spec.ts` (3 inks),
  `src/lib/Front.svelte` (login sheet), `src/lib/Cover.svelte`, `src/lib/Stars.svelte`,
  `src/lib/assets/favicon.svg`, `src/app.html` (theme color), `worker/mail.ts`, `README.md`,
  `src-tauri/icons/*` (from `npx tauri icon`), the color class names in ~30 components and pages
  (`chanterelle`→`saffron`, `spruce`→`navy`, `moss`→`steel`, `lichen`→`mist`), `package.json` 0.19.0
- Deleted: `static/new-logo/` (watermarked logo, `colors.txt`)
- Cloudflare (not in git): Worker `retsept` + custom domain `retsept.ezysmart.ee` in the Ezysmart.ee account

**Verification**
- `npm run all`: svelte-check 0 errors / 0 warnings, lint clean, 29 files / 158 tests passed, build done
- Headless Chromium against `wrangler dev` with a local D1 and the 24 recipes from
  `scripts/my-recipes.json`: login, list, recipe, week, pantry, shopping, new recipe and account at
  1280 px and 390 px, before and after
- Deployed (`npm run deploy`). workers.dev and retsept.ezysmart.ee serve the same build;
  `https://retsept.ezysmart.ee/api/health` → `{"ok":true,"db":true}`; `/logo.svg` 200;
  `/new-logo/image.png` no longer served. In your Chrome the live login page has the new design
- Not checked: logged in on the live site (I have no account there), and WebKit/Tauri

**Deviations**
- Orange is not a label ink (see 1). One line in `src/lib/cover.ts` brings it back if you want it.
- The wordmark gap was closed. The tagline "RETSILT MAITSEV" is as the generator made it.
- The proxy Worker lives in the Cloudflare dashboard, not in this repo. Its code and where it lives
  are in the README.
