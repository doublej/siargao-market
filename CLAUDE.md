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
- `just lint` — run Biome lint
- `just lint-fix` — auto-fix lint issues
- `just typecheck` — svelte-kit sync + svelte-check
- `just test` — run tests
- `just dev` — start dev server
- `just build` — production build
- `just preview` — preview production build
- `just sync` — sync SvelteKit types
- `just install` — bun install
- `just clean` — remove .svelte-kit/, build/, node_modules cache
- `just tmux-dev` — launch API + UI in tmux session (merged log at `tmp/dev.log`)
- `just tmux-attach` — attach to running tmux session
- `just tmux-kill` — kill tmux session and clean up log
- `just tmux-restart` — kill and relaunch tmux session
- `just tmux-logs` — show recent merged output from both services
- `just tmux-status` — show tmux session status

## Project Structure

```
src/
├── routes/
│   ├── +layout.svelte               # root layout
│   ├── +page.svelte                 # marketplace page
│   └── post/[post_id]/              # deeplink route
│       ├── +page.ts                 # loader (getPost)
│       └── +page.svelte             # single post view
├── lib/
│   ├── api.ts                       # API client (posts, flags, votes)
│   ├── types.ts                     # shared types, badge colors, formatTimeAgo
│   ├── categories.ts                # category metadata + labels
│   ├── search.ts                    # search matching + highlighting
│   ├── url-filters.ts               # URL ↔ filter state sync
│   ├── __tests__/
│   │   └── url-filters.test.ts       # URL filter parsing tests
│   └── components/
│       ├── PostCard.svelte           # grid card with image, badge, meta
│       ├── PostListItem.svelte       # list row variant
│       ├── PostFeedItem.svelte       # feed view variant
│       ├── PostActions.svelte        # vote, flag, share buttons
│       ├── CommentList.svelte        # expandable comment list
│       ├── FilterBar.svelte          # search, chips, sort, view toggle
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
