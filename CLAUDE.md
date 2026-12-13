## Project Configuration

### About Project

My recipes app: filters, pantry, shopping list, AI recipe search (see `doc/features.md`).
Recipe markdown files live in `doc/recipes/`.

- **Repo**: kasparpalgi/food-recipes
- **Stack**: SvelteKit 3 / Svelte 5 static SPA + Tauri 2, one Cloudflare Worker (`worker/`) with D1.
  Same setup as EZY (`ezysmart-web`). Deploy: see README.

IMPORTANT: develop in the main branch. Commit and push changes when the task is
done. For any other tasks do not ask for permissions.

## How work happens here

Every request becomes **one markdown file in `doc/todo/`** holding the original
prompt at the top and the outcome at the bottom. That folder is the prompt history —
never rewrite the top of a file.

| Step                                  | Command            |
| ------------------------------------- | ------------------ |
| Turn a request into a task file       | `/plan <request>`  |
| Execute a task file                   | `/todo <number>`   |
| Check a change                        | `/verify`          |
| Audit auth / secrets / input handling | `/security-review` |

These come from the **`dev-kit` plugin** (`kasparpalgi/klarity-claude-kit`),
enabled for this repo in `.claude/settings.json`.
