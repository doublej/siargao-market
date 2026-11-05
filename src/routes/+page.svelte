<script lang="ts">
import { goto } from '$app/navigation'
import { page } from '$app/state'
import { fetchPosts, screenshotUrl } from '$lib/api'
import { ALL_CATEGORIES } from '$lib/categories'
import FilterBar from '$lib/components/FilterBar.svelte'
import ImageGallery from '$lib/components/ImageGallery.svelte'
import PostCard from '$lib/components/PostCard.svelte'
import PostFeedItem from '$lib/components/PostFeedItem.svelte'
import PostListItem from '$lib/components/PostListItem.svelte'
import SkeletonCard from '$lib/components/SkeletonCard.svelte'
import { matchesSearch } from '$lib/search'
import type { Category, Post, SortOption, ViewMode } from '$lib/types'
import { parseFiltersFromUrl, serializeFiltersToUrl } from '$lib/url-filters'

const GROUP_ID = '679364983764072'

let posts = $state<Post[]>([])
let loading = $state(true)
let error = $state('')

const initial = parseFiltersFromUrl(page.url.searchParams)

let search = $state(initial.search)
let activeCategory = $state<Category | null>(initial.activeCategory)
let sort = $state<SortOption>(initial.sort)
let viewMode = $state<ViewMode>(initial.viewMode)
let photosOnly = $state(initial.photosOnly)
// biome-ignore lint/style/useConst: Svelte bind: requires let
let showTranslated = $state(true)
// biome-ignore lint/style/useConst: Svelte bind: requires let
let duotone = $state(true)
let authorFilter = $state<string | null>(initial.authorFilter)
let galleryPost = $state<Post | null>(null)
let galleryStartIndex = $state(0)
let debouncedSearch = $state(initial.search)

// Tracks the last URL search string we pushed, to prevent circular updates
let lastPushedSearch = $state(page.url.search)

$effect(() => {
  const q = search
  if (!q.trim()) {
    debouncedSearch = ''
    return
  }
  const timer = setTimeout(() => {
    debouncedSearch = q
  }, 200)
  return () => clearTimeout(timer)
})

// State → URL sync (debounced)
$effect(() => {
  const qs = serializeFiltersToUrl({
    search,
    activeCategory,
    sort,
    photosOnly,
    authorFilter,
    viewMode,
  })
  if (qs === lastPushedSearch) return
  const timer = setTimeout(() => {
    lastPushedSearch = qs
    goto(`/${qs}`, { keepFocus: true, noScroll: true })
  }, 300)
  return () => clearTimeout(timer)
})

// URL → state sync (back/forward navigation)
$effect(() => {
  const urlSearch = page.url.search
  if (urlSearch === lastPushedSearch) return
  lastPushedSearch = urlSearch
  const parsed = parseFiltersFromUrl(page.url.searchParams)
  search = parsed.search
  activeCategory = parsed.activeCategory
  sort = parsed.sort
  photosOnly = parsed.photosOnly
  authorFilter = parsed.authorFilter
  viewMode = parsed.viewMode
})

function displayText(p: Post): string {
  if (showTranslated) return p.translated_text || p.text
  return p.text
}

/** Posts filtered by everything except category (used for category counts) */
const preFiltered = $derived.by(() => {
  let result = posts
  if (debouncedSearch.trim()) {
    result = result.filter((p) => matchesSearch(p, debouncedSearch, showTranslated))
  }
  if (photosOnly) {
    result = result.filter((p) => p.image_count > 0 || p.image_urls.length > 0)
  }
  return result
})

const authorCounts = $derived.by(() => {
  const counts: Record<string, number> = {}
  for (const p of posts) counts[p.author] = (counts[p.author] || 0) + 1
  return counts
})

const categoryCounts = $derived.by(() => {
  const counts: Record<string, number> = {}
  for (const cat of ALL_CATEGORIES) counts[cat] = 0
  for (const p of preFiltered) counts[p.category || 'other']++
  return counts
})

const filtered = $derived.by(() => {
  let result = preFiltered
  if (authorFilter) {
    result = result.filter((p) => p.author === authorFilter)
  }
  if (activeCategory) {
    result = result.filter((p) => (p.category || 'other') === activeCategory)
  }
  return sortPosts(result, sort)
})

function hasValidDate(p: Post): boolean {
  if (!p.timestamp) return false
  return !Number.isNaN(new Date(p.timestamp).getTime())
}

function sortPosts(items: Post[], by: SortOption): Post[] {
  const dated = items.filter(hasValidDate)
  const dir = by === 'newest' ? -1 : 1
  return [...dated].sort((a, b) => {
    return dir * (new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
  })
}

async function loadPosts() {
  loading = true
  error = ''
  try {
    posts = await fetchPosts(GROUP_ID)
  } catch (e) {
    error = e instanceof Error ? e.message : 'Failed to load posts'
  } finally {
    loading = false
  }
}

let screenshotImages = $state<string[]>([])

function openGallery(post: Post, startIndex = 0) {
  if (post.image_urls.length > 0) {
    screenshotImages = []
    galleryStartIndex = startIndex
    galleryPost = post
  }
}

function openScreenshot(post: Post) {
  screenshotImages = [screenshotUrl(GROUP_ID, post.post_id)]
  galleryPost = post
}

function closeGallery() {
  galleryPost = null
  screenshotImages = []
  galleryStartIndex = 0
}

function filterByAuthor(author: string) {
  authorFilter = authorFilter === author ? null : author
}

loadPosts()
</script>

<FilterBar
	bind:search
	bind:activeCategory
	bind:authorFilter
	bind:sort
	bind:viewMode
	bind:photosOnly
	bind:showTranslated
	bind:duotone
	{categoryCounts}
	totalCount={preFiltered.length}
/>

{#if !loading && !error}
	<p class="result-count">{filtered.length} posts</p>
{/if}

{#if loading}
	<div class="masonry">
		{#each { length: 6 } as _}
			<SkeletonCard />
		{/each}
	</div>
{:else if error}
	<div class="status-block">
		<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--color-sunset)" stroke-width="1.5" stroke-linecap="round">
			<circle cx="12" cy="12" r="10" /><path d="M12 8v4m0 4h.01" />
		</svg>
		<p class="status-text">Something went wrong</p>
		<p class="status-hint">{error}</p>
		<button class="retry-btn" type="button" onclick={loadPosts}>Try again</button>
	</div>
{:else if filtered.length === 0}
	<div class="status-block empty">
		<svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="var(--color-text-muted)" stroke-width="1.5" stroke-linecap="round">
			<circle cx="20" cy="20" r="14" /><path d="m38 38-8-8" />
		</svg>
		<p class="status-text">No posts found</p>
		<p class="status-hint">Try a different search or category</p>
	</div>
{:else if viewMode === 'feed'}
	<div class="feed">
		{#each filtered as post (post.post_id)}
			<PostFeedItem {post} {showTranslated} {duotone} searchQuery={debouncedSearch} authorPostCount={authorCounts[post.author] ?? 1} onImageClick={openGallery} onScreenshotClick={openScreenshot} onAuthorClick={filterByAuthor} />
		{/each}
	</div>
{:else}
	<div class="masonry" class:list-view={viewMode === 'list'}>
		{#each filtered as post (post.post_id)}
			{#if viewMode === 'list'}
				<PostListItem {post} {showTranslated} {duotone} searchQuery={debouncedSearch} authorPostCount={authorCounts[post.author] ?? 1} onImageClick={openGallery} onScreenshotClick={openScreenshot} onAuthorClick={filterByAuthor} />
			{:else}
				<PostCard {post} {showTranslated} {duotone} searchQuery={debouncedSearch} authorPostCount={authorCounts[post.author] ?? 1} onImageClick={openGallery} onScreenshotClick={openScreenshot} onAuthorClick={filterByAuthor} />
			{/if}
		{/each}
	</div>
{/if}

{#if galleryPost}
	<ImageGallery images={screenshotImages.length > 0 ? screenshotImages : galleryPost.image_urls} startIndex={screenshotImages.length > 0 ? 0 : galleryStartIndex} onClose={closeGallery} />
{/if}

<style>
	.result-count {
		font-family: var(--font-body);
		font-size: var(--text-xs);
		text-transform: uppercase;
		letter-spacing: var(--tracking-wide);
		color: var(--color-text-muted);
		margin-bottom: var(--space-4);
	}
	.feed {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
		max-width: 720px;
		margin: 0 auto;
	}
	.masonry {
		columns: 1;
		column-gap: var(--space-5);
	}
	.masonry > :global(*) {
		break-inside: avoid;
		margin-bottom: var(--space-5);
	}
	.masonry.list-view {
		columns: 1;
		background: var(--color-card);
		border-radius: var(--radius);
		box-shadow: var(--shadow-card);
	}
	.masonry.list-view > :global(*) {
		margin-bottom: 0;
	}
	@media (min-width: 640px) {
		.masonry:not(.list-view) {
			columns: 2;
		}
	}
	@media (min-width: 1024px) {
		.masonry:not(.list-view) {
			columns: 3;
		}
	}
	.status-block {
		text-align: center;
		padding: var(--space-8) var(--space-4);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-2);
	}
	.status-block.empty {
		position: relative;
		border-radius: var(--radius);
		background: var(--color-sand);
	}
	.status-block.empty::after {
		content: "";
		position: absolute;
		inset: 0;
		pointer-events: none;
		border-radius: var(--radius);
		opacity: 0.04;
		background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E");
	}
	.status-text {
		font-family: var(--font-display);
		font-size: var(--text-md);
		font-weight: 700;
		color: var(--color-text);
		margin-top: var(--space-2);
	}
	.status-hint {
		color: var(--color-text-muted);
		font-size: var(--text-sm);
	}
	.retry-btn {
		margin-top: var(--space-3);
		padding: var(--space-2) var(--space-4);
		background: var(--color-coral);
		color: white;
		border: none;
		border-radius: var(--radius-sm);
		font-size: var(--text-sm);
		font-weight: 500;
		transition: background 0.15s;
	}
	.retry-btn:hover {
		background: #c07a6a;
	}
</style>
