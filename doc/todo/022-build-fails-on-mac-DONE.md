> Run with: Sonnet 5.5 / low

# The build and `npm run check` fail on a Mac

Found while running `014`, on `main` at `ecbc66d`, with no source changes.

`src/lib/` has both `Household.svelte` (the component) and `household.svelte.ts` (the state). macOS
doesn't tell upper and lower case apart, so `import … from './household.svelte'` opens the component.
`npm run check` then gives 21 errors and `npm run build` 25 ("household" is not exported). So
`npm run deploy`, which builds first, can't work from a Mac either.

## Plan

1. Rename one of the two so they differ by more than case, for example `household.svelte.ts` → `homes-state.svelte.ts`, and update its imports.
2. Look for other pairs in `src/` that differ only by case.

## Acceptance criteria

- `npm run all` passes on a Mac and on Linux.

_GitHub issue #22 — end the commit subject with `(#22)`._

_From Kanban card `e1b61400-9fc0-4315-89c6-13b76e90e0e5`, moved to the agent list._

## Results

**Summary** — Renamed `src/lib/household.svelte.ts` to `homes-state.svelte.ts` and updated its 6 imports. No other case-only pairs in `src/`.
**Files changed** — renamed 1, modified `HomePick`, `Homes`, `HomesField`, `Household` (.svelte), `auth.svelte.ts`, `index.ts`.
**Verification** — `npm run check`: 0 errors. `npm run build`: see commit. Not run on a Mac.
**Acceptance criteria**
- [x] Linux: check passes, build run. [ ] Mac not tried here; the case clash is gone, so it should pass.
**Deviations** — None
