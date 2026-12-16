> Run with: Opus 5.5 / high
> Machine: karel

# Recipe page

## Original Requirement

[NEVER REMOVE]

Add possible to add image url or upload on each step of cooking, add more than one general photo of recipe, display outer link that is from YouTube at the bottom itegrated so no need to leave to watch video.

_From Kanban card `cd919eec-edd1-429f-bd05-860027f78075`, moved to the agent list._

_GitHub issue #36 — end the commit subject with `(#36)`._

## Results

**Summary** — The recipe page and form now handle pictures for each step, several general
pictures from links, YouTube videos you can watch on the page, and clickable addresses in text.

- **A picture for each step.** The form has a new "Pictures for the steps" list with one
  folding row per step. Each step takes uploads and picture links, using the same picker as
  the recipe's own pictures. On the recipe page they show under their step.
- **More than one general photo.** Several uploads already worked (up to 10). Now there can
  also be several picture links: "Another picture link" adds one more field. The first picture
  is still the label's cover, and the rest show in the grid below the notes.
- **YouTube at the bottom.** A YouTube link (watch, youtu.be, shorts, embed or live) plays in a
  player at the bottom of the recipe page. The player comes from youtube-nocookie.com, so
  YouTube sets no cookies until you play it. The link's comment is the caption. YouTube links
  are left out of the plain "Links" list.
- **Clickable addresses** (from a follow-up message during the run). A web address written in
  the description, steps, notes, a link's comment or a video caption opens in a new tab.
  Addresses starting with `www.` get `https://`. Full stops, commas and closing brackets right
  after an address are left out of the link.
- **Worker.**
  - Migration `0014_pictures.sql` adds `images.step` (NULL means the recipe's own picture) and
    a `picture_links` table (url plus step).
  - `POST /api/recipes/:id/images?step=n` uploads a picture for step n (0–199). The limit is now
    50 uploaded pictures per recipe, counting its own and its steps' pictures together.
  - Recipe save/get and the public recipe carry `pictures`.
  - Step pictures are kept off the list label, the daily dish and the og:image.

**Files changed**
- Created: `migrations/0014_pictures.sql`, `src/lib/pictures.ts` (+spec), `src/lib/video.ts`
  (+spec), `src/lib/linkify.ts` (+spec), `src/lib/StepPictures.svelte`, `src/lib/Steps.svelte`,
  `src/lib/Videos.svelte`, `src/lib/Linked.svelte`
- Modified: `src/lib/{ImagesField,RecipeForm,LabelPreview}.svelte`,
  `src/lib/{images,recipes,et,index}.ts`, `src/routes/recipes/[id]/+page.svelte`,
  `worker/{images,recipes,recipe-input,public,list-query,daily,jsonld}.ts`,
  `worker/{images,visibility}.spec.ts`, `package.json` (0.26.0)

**Verification**
- `npm run check`: 0 errors, 0 warnings
- `npm run lint` (prettier + eslint): clean
- `npm test`: 36 files, 185 tests passed. New tests:
  - `video.spec.ts`: YouTube link forms, and links that are not videos
  - `pictures.spec.ts`: which pictures go where, and the form round trip
  - `linkify.spec.ts`: punctuation after addresses, `www.`, and that `javascript:` stays text
  - `images.spec.ts`: a step upload stays off the label, bad `?step` values get 404, linked
    pictures are saved and also returned without a login, and bad links or steps get 400
  - `visibility.spec.ts`: og:image skips a step picture
- `npm run build`: OK
- Not checked in a browser. The task runs on karel, and I didn't start the local Worker or
  open the pages.

**Deviations**
- Step pictures belong to the step's number, because steps are still one text box with one
  step per line. If you insert a step above, the pictures below it end up one step too early.
  When steps are deleted, their pictures are deleted on save.
- YouTube players in the Tauri desktop app were not tried. YouTube sometimes refuses to play
  embeds on pages from `tauri://` addresses (Error 153). The web app is unaffected.
- **Not deployed.** Run `npm run db:migrate` before `npm run deploy`. The new Worker reads
  `images.step`, so it fails until the migration is in.
