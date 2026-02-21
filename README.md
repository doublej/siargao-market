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

## Project Structure

```
src/
├── routes/
│   ├── +layout.svelte               # root layout
│   └── +page.svelte                 # marketplace page
├── lib/
│   ├── api.ts                       # API client
│   ├── types.ts                     # shared types
│   ├── categories.ts                # post categorisation
│   └── components/
│       ├── PostCard.svelte           # post card
│       ├── ImageGallery.svelte       # image lightbox
│       └── SkeletonCard.svelte       # loading placeholder
├── app.css                          # global styles
└── app.html                         # HTML shell
```
