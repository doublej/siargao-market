<script lang="ts">
import { fetchPosts } from '$lib/api'
import { ALL_CATEGORIES, categorise, extractPriceNumeric } from '$lib/categories'
import FilterBar from '$lib/components/FilterBar.svelte'
import ImageGallery from '$lib/components/ImageGallery.svelte'
import PostCard from '$lib/components/PostCard.svelte'
import PostListItem from '$lib/components/PostListItem.svelte'
import SkeletonCard from '$lib/components/SkeletonCard.svelte'
import type { Category, Post, SortOption, ViewMode } from '$lib/types'

const GROUP_ID = '679364983764072'

let posts = $state<Post[]>([])
let loading = $state(true)
let error = $state('')

// biome-ignore lint/style/useConst: Svelte bind: requires let
let search = $state('')
// biome-ignore lint/style/useConst: Svelte bind: requires let
let activeCategory = $state<Category | null>(null)
// biome-ignore lint/style/useConst: Svelte bind: requires let
let sort = $state<SortOption>('newest')
// biome-ignore lint/style/useConst: Svelte bind: requires let
let viewMode = $state<ViewMode>('grid')
// biome-ignore lint/style/useConst: Svelte bind: requires let
let photosOnly = $state(false)
// biome-ignore lint/style/useConst: Svelte bind: requires let
let priceMin = $state('')
// biome-ignore lint/style/useConst: Svelte bind: requires let
let priceMax = $state('')
let galleryPost = $state<Post | null>(null)

function displayText(p: Post): string {
  return p.translated_text || p.text
}

function matchesPriceRange(p: Post, min: number | null, max: number | null): boolean {
  const price = extractPriceNumeric(displayText(p))
  if (price === null) return false
  if (min !== null && price < min) return false
  if (max !== null && price > max) return false
  return true
}

/** Posts filtered by everything except category (used for category counts) */
const preFiltered = $derived.by(() => {
  let result = posts
  if (search.trim()) {
    const q = search.toLowerCase()
    result = result.filter(
      (p) => displayText(p).toLowerCase().includes(q) || p.text.toLowerCase().includes(q),
    )
  }
  if (photosOnly) {
    result = result.filter((p) => p.image_urls.length > 0)
  }
  const min = priceMin ? Number(priceMin) : null
  const max = priceMax ? Number(priceMax) : null
  if (min !== null || max !== null) {
    result = result.filter((p) => matchesPriceRange(p, min, max))
  }
  return result
})

const categoryCounts = $derived.by(() => {
  const counts: Record<string, number> = {}
  for (const cat of ALL_CATEGORIES) counts[cat] = 0
  for (const p of preFiltered) counts[categorise(displayText(p))]++
  return counts
})

const filtered = $derived.by(() => {
  let result = preFiltered
  if (activeCategory) {
    result = result.filter((p) => categorise(displayText(p)) === activeCategory)
  }
  return sortPosts(result, sort)
})

function sortPosts(items: Post[], by: SortOption): Post[] {
  if (by === 'newest' || by === 'oldest') {
    const dir = by === 'newest' ? -1 : 1
    return [...items].sort((a, b) => {
      return dir * (new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
    })
  }
  const dir = by === 'price-asc' ? 1 : -1
  return [...items].sort((a, b) => {
    const pa = extractPriceNumeric(displayText(a))
    const pb = extractPriceNumeric(displayText(b))
    if (pa === null && pb === null) return 0
    if (pa === null) return 1
    if (pb === null) return -1
    return dir * (pa - pb)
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

function openGallery(post: Post) {
  if (post.image_urls.length > 0) galleryPost = post
}

function closeGallery() {
  galleryPost = null
}

loadPosts()
</script>

<FilterBar
	bind:search
	bind:activeCategory
	bind:sort
	bind:viewMode
	bind:photosOnly
	bind:priceMin
	bind:priceMax
	{categoryCounts}
	totalCount={preFiltered.length}
/>

{#if !loading && !error}
	<p class="result-count">{filtered.length} posts</p>
{/if}

{#if loading}
	<div class="grid">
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
	<div class="status-block">
		<svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="var(--color-text-muted)" stroke-width="1.5" stroke-linecap="round">
			<circle cx="20" cy="20" r="14" /><path d="m38 38-8-8" />
		</svg>
		<p class="status-text">No posts found</p>
		<p class="status-hint">Try a different search or category</p>
	</div>
{:else}
	<div class="grid" class:list-view={viewMode === 'list'}>
		{#each filtered as post (post.post_id)}
			{#if viewMode === 'list'}
				<PostListItem {post} onImageClick={openGallery} />
			{:else}
				<PostCard {post} onImageClick={openGallery} />
			{/if}
		{/each}
	</div>
{/if}

{#if galleryPost}
	<ImageGallery images={galleryPost.image_urls} onClose={closeGallery} />
{/if}

<style>
	.result-count {
		color: var(--color-text-muted);
		font-size: 0.8rem;
		margin-bottom: 1rem;
	}
	.grid {
		display: grid;
		grid-template-columns: 1fr;
		gap: 1.25rem;
	}
	@media (min-width: 640px) {
		.grid:not(.list-view) {
			grid-template-columns: repeat(2, 1fr);
		}
	}
	@media (min-width: 1024px) {
		.grid:not(.list-view) {
			grid-template-columns: repeat(3, 1fr);
		}
	}
	.status-block {
		text-align: center;
		padding: 4rem 1rem;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}
	.status-text {
		font-size: 1.1rem;
		font-weight: 600;
		color: var(--color-text);
		margin-top: 0.5rem;
	}
	.status-hint {
		color: var(--color-text-muted);
		font-size: 0.9rem;
	}
	.retry-btn {
		margin-top: 0.75rem;
		padding: 0.5rem 1.25rem;
		background: var(--color-ocean);
		color: white;
		border: none;
		border-radius: var(--radius-sm);
		font-size: 0.9rem;
		font-weight: 500;
		transition: background 0.15s;
	}
	.retry-btn:hover {
		background: var(--color-ocean-dark);
	}
</style>
