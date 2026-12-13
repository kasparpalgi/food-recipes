> Run with: Opus 5.5 / max
> Machine: mac

# Way better design

## Original Requirement

[NEVER REMOVE]

USe the best available in the internet design skill and make it look much better. List view on bigger screens maybe 3-4 items in one row. Nice cards. Svelte scale in/out animations, other cool animations, animating icons like on tekdok app.

_From Kanban card `59cb8798-5593-4afd-b0f8-cefef468af1f`, moved to the agent list._

_GitHub issue #18 — end the commit subject with `(#18)`._

## Results

**Summary** — The whole app has a new design. It is **not live yet**: the session ran out of usage before the deploy. Task `022` checks it in WebKit (iPhone, Tauri window) and deploys it.

1. **Cards:** every recipe is a matchbox label in one flat color, with its photo or a drawing. There are 4 in a row from 1024 px, 3 from 640 px and 2 on a phone. The title decides the drawing (jar, soup, pasta, pan, pie…) and what is in it, such as chanterelles.
2. **Scale in/out:** cards scale in one after the other and scale out when a filter drops them. The rest move to their new places.
3. **Other animations:** a card opens into its recipe page and closes back into the list. Drawings wake up on hover: lids lift, pans toss. "Made today" stamps the date on the label. A ticked item flies into the basket on the shopping list.
4. **Icons:** `@jis3r/icons`, the same set as tekdok. They move on hover, and once for each tap on a phone.

**"Reduce motion" is on in this Mac's settings**, so here the app only fades, as tekdok does. To see the animations, turn it off in System Settings under Accessibility, or use another device.

**Design skills used:** Anthropic's `frontend-design`, Impeccable (pbakaus/impeccable) and Emil Kowalski's skills (emilkowalski/skills). I followed their text. The last two are not installed or copied into the repo.

**Files changed**

- Created in `src/lib/`: `Back`, `Button`, `Cover`, `DayDish`, `Empty`, `FilterPanel`, `Front`, `Ingredients`, `LabelPreview`, `MovingIcon`, `Pick`, `RecipeCard`, `RecipeHead`, `ShoppingRow`, `Title` (all `.svelte`), `cover.ts`, `cover.spec.ts`, `cover/` (the drawings), `motion.ts`, `opening.svelte.ts`
- Created: `src/routes/motion.css`
- Renamed: `src/lib/Tabs.svelte` → `Nav.svelte`
- Deleted: `src/lib/components/ui/input/`, no longer used
- Modified: all pages, most other components in `src/lib/`, `layout.css`, `app.html`, the favicon, `et.ts`, `recipes.ts`, `auth.svelte.ts`, `README.md`, `doc/features.md`, `package.json` (font Sansita, version 0.9.0 → 0.10.0)

**Verification**

- `npm run all`: check, lint, 116/116 tests and build pass.
- **In Chrome, local:** every page at 9 widths (320–1920 px) in both languages, nothing overflows sideways. Filters, a new recipe with a picture, edit, delete and the shopping list work. With reduced motion nothing is stuck or hidden.
- **Lighthouse on 8 pages:** accessibility 100, best practices 100.
- **Not checked:** WebKit (Safari, iPhone, Tauri window) and the live site.

**Deviations and things to know**

- On a 320 px screen the week page breaks the long word "kukeseenesupp".
- JS grew from 123 to 144 kB and CSS from 10 to 14 kB (gzip).
