# siargao-market

> Marketplace-style listing site for Siargao FB group posts

## Stack

- TypeScript, bun, Biome, Vitest
- SvelteKit + Vite
- Backend: FastAPI (`fb-scrape`) on port 8000

## Commands

Use `just` as the task runner:

- `just check` — run all checks (loc-check + dir-check + lint + typecheck + test)
- `just loc-check` — check file lengths (thresholds in `.quality.json`)
- `just dir-check` — check files per directory (thresholds in `.quality.json`)
- `just dev` — start dev server
- `just build` — production build
- `just preview` — preview production build
- `just sync` — sync SvelteKit types
- `just test` — run tests
- `just lint-fix` — auto-fix lint issues
- `just tmux-dev` — launch API + UI in tmux session (merged log at `tmp/dev.log`)
- `just tmux-kill` — kill tmux session and clean up log
- `just tmux-logs` — show recent merged output from both services

## Project Structure

```
src/
├── routes/
│   ├── +layout.svelte               # root layout
│   └── +page.svelte                 # marketplace page
├── lib/
│   ├── api.ts                       # API client (fetchPosts)
│   ├── types.ts                     # Post, Category, GroupPostsResult
│   ├── categories.ts                # keyword-based categorisation
│   └── components/
│       ├── PostCard.svelte           # post card with image, badge, meta
│       ├── ImageGallery.svelte       # lightbox overlay
│       └── SkeletonCard.svelte       # loading placeholder
├── app.css                          # global styles, CSS variables
└── app.html                         # HTML shell
svelte.config.js
vite.config.ts
package.json
tsconfig.json
biome.json
Justfile
.quality.json
```

## API

Backend endpoint: `GET /api/scrape/group/{group_id}` → `{ group_id, post_count, posts: Post[] }`

## Conventions

- ES modules (`"type": "module"`)
- Strict TypeScript config
- Biome for linting and formatting (not ESLint/Prettier)
- SvelteKit file-based routing (`src/routes/`)
- Shared code in `src/lib/`
- Keep functions small (5–10 lines target, 20 max)
- Prefer explicit, readable code over cleverness
- Handle errors at boundaries; let unexpected errors surface

See [agent.md](agent.md) for AI coding agent workflow and guidelines.
