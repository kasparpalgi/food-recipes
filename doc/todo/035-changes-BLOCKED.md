> Run with: Opus 5.5 / xhigh
> Machine: karel

# SEO

## Original Requirement

[NEVER REMOVE]

In Mac Chrome Cloudfare open - change domain to shorter [rets.ezysmart.ee](http://rets.ezysmart.ee) and make a proper SEO to it. Then I add sitemap.xml to google console.

_From Kanban card `dcfcb999-6f57-4473-833d-2da15dcbfa07`, moved to the agent list._

_GitHub issue #35 — end the commit subject with `(#35)`._

## Results

**Summary** — The code now uses **https://rets.ezysmart.ee** and has better SEO. It is **not deployed**,
and the Cloudflare part is not done: the run hit its usage limit on the Cloudflare sign-in page.
- `SITE` is now rets.ezysmart.ee: canonical links, sitemap, mail links, robots.txt and the Tauri sign-up text
- `/` gets a server-written head (`worker/head.ts`): title, description, canonical, Open Graph,
  Twitter card and a schema.org WebSite. `/` was added to `run_worker_first`
- Recipe heads also get `og:site_name`, `og:locale`, `twitter:card`, ISO `datePublished` and
  `dateModified`, and the share picture `static/og.png` (logo, 1200×630) when there is no photo
- A missing or private recipe page sends `X-Robots-Tag: noindex`. `robots.txt` keeps crawlers out of
  the pages behind a login. The sitemap lists `/`
- The recipe tab title in the app is "Title · Rets Ept", the same as the server's

**Files changed** — created `worker/head.ts`, `static/og.png`; modified `worker/public.ts`,
`worker/index.ts`, `wrangler.jsonc`, `src/lib/brand.ts`, `static/robots.txt`,
`src/routes/recipes/[id]/+page.svelte`, `worker/visibility.spec.ts`, `worker/mail.spec.ts`,
`README.md`, `doc/ShopPrices.md`, `package.json` 0.27.0

**Verification** — `npm run all`: svelte-check 0 errors, lint clean, 36 files / 187 tests passed, build
done. Tested locally with `wrangler dev`: `/` has the new head; `/recipes/999-x` returns `X-Robots-Tag: noindex`;
the sitemap has `/`; `/og.png` returns 200.

**Still to do** — In the Ezysmart.ee Cloudflare account (`3e07400eae01af98c943a65f62139e48`), the
Cloudflare dashboard was signed out. It showed the saved-profile picker:
1. Worker `retsept` → Domains: add custom domain `rets.ezysmart.ee` and check that it opens the app
2. Then `npm run db:migrate` (0014, additive) and `npm run deploy`. Don't deploy before step 1:
   canonicals would point to a site that does not exist yet
3. Change the `retsept` Worker code so the old name sends pages (not `/api/`) to the new one:
   `if (url.hostname === 'retsept.ezysmart.ee' && !url.pathname.startsWith('/api/')) { url.hostname = 'rets.ezysmart.ee'; return Response.redirect(url, 301); }`
   before it passes the request on to workers.dev
4. Turnstile widget (if there is one): add hostname `rets.ezysmart.ee`
5. You: add `https://rets.ezysmart.ee/sitemap.xml` in Google Search Console. A Domain property for
   ezysmart.ee covers the subdomain
- You will need to log in again on rets.ezysmart.ee, because logins are kept per site

**Deviations** — No aggregateRating: the guest recipe page doesn't show the average stars, and Google
requires the rating to be visible on the page. workers.dev is not redirected; the canonical links
point to rets.ezysmart.ee.
