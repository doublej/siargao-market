# siargao-market

Marketplace-style listing site for scraped posts from Siargao FB groups. Built with SvelteKit, backed by a FastAPI scraper.

## Requirements

- [Bun](https://bun.sh/)
- [just](https://github.com/casey/just) (task runner)
- Backend: [fb-scrape](../../python/fb-scrape) API on port 8000

## Getting Started

```bash
bun install
just tmux-dev    # launches API + UI in tmux
```

## Commands

| Command | Description |
|---------|-------------|
| `just dev` | Start Vite dev server |
| `just build` | Build for production |
| `just check` | Run all quality checks |
| `just lint-fix` | Auto-fix lint/format |
| `just test` | Run tests |
| `just tmux-dev` | Launch API + UI in tmux |

Run `just` with no arguments to see all available recipes.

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
│   ├── api.ts                       # API client
│   ├── types.ts                     # shared types
│   ├── categories.ts                # post categorisation
│   ├── search.ts                    # search matching + highlighting
│   ├── url-filters.ts               # URL ↔ filter state sync
│   ├── __tests__/
│   │   └── url-filters.test.ts      # URL filter parsing tests
│   └── components/
│       ├── PostCard.svelte           # grid card with image, badge, meta
│       ├── PostListItem.svelte       # list row variant
│       ├── PostFeedItem.svelte       # feed view variant
│       ├── PostActions.svelte        # vote, flag, share buttons
│       ├── CommentList.svelte        # expandable comment list
│       ├── FilterBar.svelte          # search, chips, sort, view toggle
│       ├── ImageGallery.svelte       # image lightbox
│       └── SkeletonCard.svelte       # loading placeholder
├── app.css                          # global styles
└── app.html                         # HTML shell
```
