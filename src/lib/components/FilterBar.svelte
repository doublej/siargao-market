<script lang="ts">
import { ALL_CATEGORIES, CATEGORY_META } from '$lib/categories'
import type { Category, SortOption, ViewMode } from '$lib/types'

type Props = {
  search: string
  activeCategory: Category | null
  sort: SortOption
  viewMode: ViewMode
  photosOnly: boolean
  priceMin: string
  priceMax: string
  categoryCounts: Record<string, number>
  totalCount: number
}

let {
  search = $bindable(),
  activeCategory = $bindable(),
  sort = $bindable(),
  viewMode = $bindable(),
  photosOnly = $bindable(),
  priceMin = $bindable(),
  priceMax = $bindable(),
  categoryCounts,
  totalCount,
}: Props = $props()
let priceExpanded = $state(false)

function toggleCategory(cat: Category) {
  activeCategory = activeCategory === cat ? null : cat
}

function clearSearch() {
  search = ''
}

function clearCategory() {
  activeCategory = null
}

function clearPhotos() {
  photosOnly = false
}

function clearPriceRange() {
  priceMin = ''
  priceMax = ''
  priceExpanded = false
}

function clearAll() {
  search = ''
  activeCategory = null
  photosOnly = false
  clearPriceRange()
}

type ActiveFilter = { label: string; clear: () => void }

const activeFilters: ActiveFilter[] = $derived.by(() => {
  const filters: ActiveFilter[] = []
  if (activeCategory) {
    filters.push({ label: activeCategory, clear: clearCategory })
  }
  if (priceMin || priceMax) {
    const min = priceMin ? `₱${Number(priceMin).toLocaleString()}` : '₱0'
    const max = priceMax ? `₱${Number(priceMax).toLocaleString()}` : '∞'
    filters.push({ label: `${min}–${max}`, clear: clearPriceRange })
  }
  if (photosOnly) {
    filters.push({ label: 'With photos', clear: clearPhotos })
  }
  if (search.trim()) {
    filters.push({ label: `"${search.trim()}"`, clear: clearSearch })
  }
  return filters
})
</script>
<div class="controls">
	<div class="search-wrapper">
		<svg class="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
			<circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
		</svg>
		<input class="search" type="text" placeholder="Search the market..." bind:value={search} />
		{#if search}
			<button class="search-clear" type="button" onclick={clearSearch} aria-label="Clear search">&times;</button>
		{/if}
	</div>
	<div class="chips">
		<button class="chip" class:active={activeCategory === null} type="button" onclick={() => (activeCategory = null)}>
			All ({totalCount})
		</button>
		{#each ALL_CATEGORIES as cat}
			<button class="chip" class:active={activeCategory === cat} type="button" onclick={() => toggleCategory(cat)}>
				{CATEGORY_META[cat]} {cat} ({categoryCounts[cat] ?? 0})
			</button>
		{/each}
	</div>
	<div class="toolbar">
		<select class="sort-select" bind:value={sort}>
			<option value="newest">Newest first</option>
			<option value="oldest">Oldest first</option>
			<option value="price-asc">Price: low → high</option>
			<option value="price-desc">Price: high → low</option>
		</select>
		<button class="tool-chip" class:active={priceExpanded} type="button" onclick={() => (priceExpanded = !priceExpanded)}>
			₱ Price
		</button>
		<button class="tool-chip" class:active={photosOnly} type="button" onclick={() => (photosOnly = !photosOnly)}>
			📷 Photos
		</button>
		<div class="view-toggle">
			<button class="view-btn" class:active={viewMode === 'grid'} type="button" onclick={() => (viewMode = 'grid')} aria-label="Grid view">
				<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
					<rect x="0" y="0" width="7" height="7" rx="1" />
					<rect x="9" y="0" width="7" height="7" rx="1" />
					<rect x="0" y="9" width="7" height="7" rx="1" />
					<rect x="9" y="9" width="7" height="7" rx="1" />
				</svg>
			</button>
			<button class="view-btn" class:active={viewMode === 'list'} type="button" onclick={() => (viewMode = 'list')} aria-label="List view">
				<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
					<rect x="0" y="1" width="16" height="3" rx="1" />
					<rect x="0" y="6.5" width="16" height="3" rx="1" />
					<rect x="0" y="12" width="16" height="3" rx="1" />
				</svg>
			</button>
		</div>
	</div>
	{#if priceExpanded}
		<div class="price-range">
			<input class="price-input" type="number" placeholder="Min" bind:value={priceMin} min="0" />
			<span class="price-sep">–</span>
			<input class="price-input" type="number" placeholder="Max" bind:value={priceMax} min="0" />
		</div>
	{/if}
	{#if activeFilters.length > 0}
		<div class="active-filters">
			<span class="filter-count">Showing {totalCount} posts</span>
			{#each activeFilters as filter}
				<span class="filter-tag">
					{filter.label}
					<button class="filter-remove" type="button" onclick={filter.clear} aria-label="Remove filter">&times;</button>
				</span>
			{/each}
			{#if activeFilters.length > 1}
				<button class="clear-all" type="button" onclick={clearAll}>Clear all</button>
			{/if}
		</div>
	{/if}
</div>

<style>
	.controls { margin-bottom: 1rem; }
	.search-wrapper { position: relative; }
	.search-icon {
		position: absolute;
		left: 12px;
		top: 50%;
		transform: translateY(-50%);
		color: var(--color-text-muted);
		pointer-events: none;
	}
	.search {
		width: 100%;
		padding: 0.75rem 2.5rem;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		font-size: 1rem;
		font-family: var(--font-sans);
		background: var(--color-card);
	}
	.search:focus {
		outline: none;
		border-color: var(--color-ocean);
		box-shadow: 0 0 0 4px rgba(26, 143, 138, 0.1);
	}
	.search-clear {
		position: absolute;
		right: 8px;
		top: 50%;
		transform: translateY(-50%);
		background: none;
		border: none;
		color: var(--color-text-muted);
		font-size: 1.25rem;
		padding: 4px 8px;
		line-height: 1;
	}
	.search-clear:hover { color: var(--color-text); }
	.chips {
		display: flex;
		gap: 0.5rem;
		margin-top: 0.75rem;
		overflow-x: auto;
		-webkit-overflow-scrolling: touch;
		scrollbar-width: none;
		padding-bottom: 2px;
	}
	.chips::-webkit-scrollbar { display: none; }
	.chip, .tool-chip {
		border-radius: 999px;
		border: 1px solid var(--color-border);
		background: var(--color-card);
		color: var(--color-text-muted);
		transition: all 0.15s;
		white-space: nowrap;
	}
	.chip { padding: 0.4rem 0.9rem; font-size: 0.85rem; flex-shrink: 0; }
	.tool-chip { padding: 0.4rem 0.75rem; font-size: 0.8rem; }
	.chip:hover, .tool-chip:hover { border-color: var(--color-ocean); color: var(--color-ocean); }
	.chip:hover { background: var(--color-ocean-light); }
	.chip.active, .tool-chip.active {
		background: var(--color-ocean);
		color: white;
		border-color: var(--color-ocean);
	}
	.chip.active { box-shadow: 0 0 0 3px rgba(26, 143, 138, 0.15); }
	.toolbar {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-top: 0.75rem;
		flex-wrap: wrap;
	}
	.sort-select {
		padding: 0.4rem 0.6rem;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		background: var(--color-card);
		font-size: 0.85rem;
		font-family: var(--font-sans);
		color: var(--color-text);
	}
	.sort-select:focus, .price-input:focus { outline: none; border-color: var(--color-ocean); }
	.view-toggle {
		display: flex;
		margin-left: auto;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		overflow: hidden;
	}
	.view-btn {
		padding: 0.4rem 0.5rem;
		background: var(--color-card);
		border: none;
		color: var(--color-text-muted);
		display: flex;
		align-items: center;
		transition: all 0.15s;
	}
	.view-btn:not(:last-child) { border-right: 1px solid var(--color-border); }
	.view-btn.active { background: var(--color-ocean); color: white; }
	.view-btn:hover:not(.active) { background: var(--color-ocean-light); color: var(--color-ocean); }
	.price-range { display: flex; align-items: center; gap: 0.5rem; margin-top: 0.5rem; }
	.price-input {
		width: 120px;
		padding: 0.4rem 0.6rem;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		font-size: 0.85rem;
		font-family: var(--font-sans);
		background: var(--color-ocean-subtle, var(--color-card));
	}
	.price-sep { color: var(--color-text-muted); }
	.active-filters {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-top: 0.75rem;
		flex-wrap: wrap;
		font-size: 0.8rem;
	}
	.filter-count { color: var(--color-text-muted); }
	.filter-tag {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		padding: 0.2rem 0.5rem;
		background: var(--color-ocean-light);
		color: var(--color-ocean-dark);
		border-radius: 999px;
		font-size: 0.75rem;
	}
	.filter-remove, .clear-all { background: none; border: none; padding: 0; }
	.filter-remove { color: var(--color-ocean-dark); font-size: 0.9rem; line-height: 1; padding: 0 2px; opacity: 0.7; }
	.filter-remove:hover { opacity: 1; }
	.clear-all { color: var(--color-ocean); font-size: 0.75rem; text-decoration: underline; }
	@media (max-width: 639px) {
		.controls {
			position: sticky;
			top: 0;
			z-index: 100;
			background: var(--color-bg);
			padding: 0.75rem 0;
			margin: -0.75rem 0 1rem;
		}
	}
</style>
