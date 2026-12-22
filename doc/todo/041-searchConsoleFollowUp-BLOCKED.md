> Run with: Opus 5.5 / medium

# Search Console follow-up

## Original Requirement

[NEVER REMOVE]

retsept.ezysmart.ee email said: Alternative page with proper canonical tag, Blocked by robots.txt, Page with redirect.
Also: Recipes structured data issues — critical: Missing field 'image'; non-critical: recipeCuisine, video, nutrition, aggregateRating, author.

_(Asked from the ezyspace-landing session, task 032.)_

## Results

**Summary**

- `image` and `author` were already live from task 039 (checked on a live recipe page). The email reports the old crawl, so it needs "Validate fix" in Search Console.
- `recipeCuisine`: now filled from cuisine tags (`CUISINES` in `src/lib/tags.ts`: armenian, georgian, polish). Recipes without a cuisine tag leave it out.
- Plain `http://retsept.ezysmart.ee/...` answers 200, a second copy of every page (its canonical points to https, which is why Google reports "Alternative page with proper canonical tag"). A redirect in the Worker had no effect: Cloudflare answers http from its edge (`CF-Cache-Status: HIT`, even with a fresh query string) before the Worker runs, so that code was removed. **Human TODO:** Cloudflare dashboard → ezysmart.ee → SSL/TLS → Edge Certificates → turn on **Always Use HTTPS**.
- "Blocked by robots.txt": the login/app pages are blocked on purpose, so this is expected, no change.
- "Page with redirect" / "Alternative page with proper canonical tag": informational. Google follows the redirect and the canonical as intended.
- video, nutrition, aggregateRating: no honest data for them, left out (as in 039).

**Files changed**: `worker/head.ts`, `src/lib/tags.ts`, `worker/visibility.spec.ts`, `package.json`, `package-lock.json` (0.30.0 → 0.30.1)

**Verification**: `npm test` 197/197; `npm run check` 0 errors; eslint/prettier clean.

**Deviations**: the http→https redirect has to be a Cloudflare setting, not code.

### Re-run 2026-12-22

**Summary** — code work was already complete and on `main` (3ac07a1, 3f2e670). Only the Cloudflare switch is left, and I could not do it:
- `curl -I http://retsept.ezysmart.ee/` still answers `200 OK`, so Always Use HTTPS is off.
- Chrome: Cloudflare dashboard is signed out (profile chooser), and signing in needs a password.
- The `CLOUDFLARE_API_TOKEN` in `.env` sees no `ezysmart.ee` zone (`/zones?name=ezysmart.ee` returns 0 results), so it cannot change the zone setting.

**Needed from you** — Cloudflare dashboard → ezysmart.ee → SSL/TLS → Edge Certificates → turn on **Always Use HTTPS**. Then in Search Console click **Validate fix** for the "Missing field 'image'" and "Alternative page with proper canonical tag" issues.

**Files changed** — this task file only. **Verification** — no code changed. **Deviations** — None.
