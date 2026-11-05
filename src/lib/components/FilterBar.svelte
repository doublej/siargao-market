<script lang="ts">
import { ALL_CATEGORIES, CATEGORY_META } from '$lib/categories'
import type { Category, SortOption, ViewMode } from '$lib/types'
import {
  Bike,
  Briefcase,
  Camera,
  Contrast,
  Globe,
  Home,
  MapPinOff,
  Megaphone,
  MessageCircle,
  PartyPopper,
  Pin,
  Search,
  Tag,
  UtensilsCrossed,
  Wrench,
} from 'lucide-svelte'

const CATEGORY_ICONS: Record<Category, typeof Tag> = {
  'for-sale': Tag,
  wanted: Search,
  housing: Home,
  services: Wrench,
  jobs: Briefcase,
  events: PartyPopper,
  'food-dining': UtensilsCrossed,
  transport: Bike,
  community: MessageCircle,
  'lost-found': MapPinOff,
  announcement: Megaphone,
  other: Pin,
}

type Props = {
  search: string
  activeCategory: Category | null
  authorFilter: string | null
  sort: SortOption
  viewMode: ViewMode
  photosOnly: boolean
  showTranslated: boolean
  duotone: boolean
  categoryCounts: Record<string, number>
  totalCount: number
}

let {
  search = $bindable(),
  activeCategory = $bindable(),
  authorFilter = $bindable(),
  sort = $bindable(),
  viewMode = $bindable(),
  photosOnly = $bindable(),
  showTranslated = $bindable(),
  duotone = $bindable(),
  categoryCounts,
  totalCount,
}: Props = $props()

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

function clearAuthor() {
  authorFilter = null
}

function clearAll() {
  search = ''
  activeCategory = null
  authorFilter = null
  photosOnly = false
}

type ActiveFilter = { label: string; clear: () => void }

const activeFilters: ActiveFilter[] = $derived(
  (
    [
      authorFilter && { label: `By ${authorFilter}`, clear: clearAuthor },
      activeCategory && {
        label: CATEGORY_META[activeCategory]?.label ?? activeCategory,
        clear: clearCategory,
      },
      photosOnly && { label: 'With photos', clear: clearPhotos },
      search.trim() && { label: `"${search.trim()}"`, clear: clearSearch },
    ] as const
  ).filter(Boolean) as ActiveFilter[],
)
</script>
<div class="controls">
	<div class="search-wrapper">
		<svg class="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
			<circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
		</svg>
		<input class="search" type="text" placeholder="Search the market..." inputmode="search" enterkeyhint="search" aria-label="Search posts" bind:value={search} />
		{#if search}
			<button class="search-clear" type="button" onclick={clearSearch} aria-label="Clear search">&times;</button>
		{/if}
	</div>
	<div class="chips" role="radiogroup">
		<button class="chip" class:active={activeCategory === null} type="button" role="radio" aria-checked={activeCategory === null} onclick={() => (activeCategory = null)}>
			All <span class="chip-count">{totalCount}</span>
		</button>
		{#each ALL_CATEGORIES as cat}
			{@const Icon = CATEGORY_ICONS[cat]}
			{@const count = categoryCounts[cat] ?? 0}
			<button class="chip" class:active={activeCategory === cat} class:dimmed={count === 0} type="button" role="radio" aria-checked={activeCategory === cat} onclick={() => toggleCategory(cat)}>
				<Icon size={14} strokeWidth={2} />
				{CATEGORY_META[cat].label} <span class="chip-count">{count}</span>
			</button>
		{/each}
	</div>
	<div class="toolbar" role="toolbar" aria-label="Filter options">
		<select class="sort-select" bind:value={sort}>
			<option value="newest">Newest first</option>
			<option value="oldest">Oldest first</option>
		</select>
		<button class="tool-chip" class:active={photosOnly} type="button" onclick={() => (photosOnly = !photosOnly)}>
			<Camera size={14} strokeWidth={2} /> Photos
		</button>
		<div class="toggles">
			<label class="switch-label">
				<Globe size={14} strokeWidth={2} />
				<button class="switch" class:on={showTranslated} type="button" role="switch" aria-checked={showTranslated} aria-label="Toggle translation" onclick={() => (showTranslated = !showTranslated)}>
					<span class="switch-thumb"></span>
				</button>
				Translated
			</label>
			<label class="switch-label">
				<Contrast size={14} strokeWidth={2} />
				<button class="switch" class:on={duotone} type="button" role="switch" aria-checked={duotone} aria-label="Toggle duotone filter" onclick={() => (duotone = !duotone)}>
					<span class="switch-thumb"></span>
				</button>
				Duotone
			</label>
		</div>
		<div class="view-toggle" role="radiogroup" aria-label="View mode">
			<button class="view-btn" class:active={viewMode === 'grid'} type="button" role="radio" aria-checked={viewMode === 'grid'} onclick={() => (viewMode = 'grid')} aria-label="Grid view">
				<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
					<rect x="0" y="0" width="7" height="7" rx="1" />
					<rect x="9" y="0" width="7" height="7" rx="1" />
					<rect x="0" y="9" width="7" height="7" rx="1" />
					<rect x="9" y="9" width="7" height="7" rx="1" />
				</svg>
			</button>
			<button class="view-btn" class:active={viewMode === 'list'} type="button" role="radio" aria-checked={viewMode === 'list'} onclick={() => (viewMode = 'list')} aria-label="List view">
				<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
					<rect x="0" y="1" width="16" height="3" rx="1" />
					<rect x="0" y="6.5" width="16" height="3" rx="1" />
					<rect x="0" y="12" width="16" height="3" rx="1" />
				</svg>
			</button>
			<button class="view-btn" class:active={viewMode === 'feed'} type="button" role="radio" aria-checked={viewMode === 'feed'} onclick={() => (viewMode = 'feed')} aria-label="Feed view">
				<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
					<rect x="1" y="0" width="6" height="16" rx="1" />
					<rect x="9" y="0" width="6" height="16" rx="1" />
				</svg>
			</button>
		</div>
	</div>
	{#if activeFilters.length > 0}
		<div class="active-filters" aria-live="polite">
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
	.controls {
		--fb-accent: #5E6AD2;
		--fb-accent-subtle: rgba(94,106,210,0.08);
		--fb-accent-ring: rgba(94,106,210,0.2);
		--fb-bg: rgba(255,255,255,0.85);
		--fb-surface: #ffffff;
		--fb-border: #e2e2e2;
		--fb-border-hover: #c0c0c0;
		--fb-text: #1a1a1a;
		--fb-text-secondary: #6b6b6b;
		--fb-text-tertiary: #9a9a9a;

		position: sticky;
		top: 0;
		z-index: 100;
		background: var(--fb-bg);
		padding: 12px 0;
		margin-bottom: var(--space-3);
		box-shadow: 0 1px 0 0 rgba(0,0,0,0.06);
		overflow-x: clip;
	}
	.search-wrapper { position: relative; width: 100%; max-width: 100%; margin-bottom: 10px; }
	.search-icon {
		position: absolute;
		left: 14px;
		top: 50%;
		transform: translateY(-50%);
		color: var(--fb-text-tertiary);
		pointer-events: none;
		width: 16px;
		height: 16px;
	}
	.search {
		width: 100%;
		padding: 0.5rem 2.5rem 0.5rem 2.25rem;
		border: 1px solid var(--fb-border);
		border-radius: 8px;
		font-size: 0.875rem;
		font-family: var(--font-body);
		background: var(--fb-surface);
		box-shadow: none;
		transition: all 0.2s;
		min-height: 40px;
	}
	.search:focus { outline: none; border-color: var(--fb-accent); box-shadow: 0 0 0 2px var(--fb-accent-ring); }
	.search-clear {
		position: absolute;
		right: 12px;
		top: 50%;
		transform: translateY(-50%);
		background: none;
		border: none;
		color: var(--fb-text-tertiary);
		font-size: 1.25rem;
		padding: 4px 8px;
		line-height: 1;
		min-height: 44px;
		min-width: 44px;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.search-clear:hover { color: var(--fb-text); }
	@media (max-width: 639px) {
		.search { font-size: 16px; }
	}
	.chips {
		display: flex;
		gap: 6px;
		margin-top: 10px;
		overflow-x: auto;
		-webkit-overflow-scrolling: touch;
		scrollbar-width: none;
		padding-bottom: 2px;
		margin-right: calc(-1 * var(--space-4));
		padding-right: var(--space-4);
	}
	.chips::-webkit-scrollbar { display: none; }
	.chip, .tool-chip {
		border-radius: 6px;
		border: 1px solid var(--fb-border);
		background: transparent;
		color: var(--fb-text-secondary);
		font-family: var(--font-body);
		font-size: 0.8125rem;
		text-transform: none;
		letter-spacing: normal;
		font-weight: 500;
		transition: all 0.15s;
		white-space: nowrap;
	}
	.chip { padding: 5px 10px; min-height: 32px; flex-shrink: 0; display: inline-flex; align-items: center; gap: 5px; }
	.tool-chip { padding: 5px 10px; min-height: 32px; display: inline-flex; align-items: center; gap: 5px; }
	.chip:hover, .tool-chip:hover { background: var(--fb-accent-subtle); border-color: var(--fb-border-hover); color: var(--fb-text); }
	.chip.active, .tool-chip.active {
		background: var(--fb-accent);
		color: white;
		border-color: var(--fb-accent);
	}
	.chip.dimmed { opacity: 0.45; }
	.chip.dimmed:hover { opacity: 1; }
	.chip-count { font-size: 0.75rem; font-weight: 400; color: var(--fb-text-tertiary); }
	.chip.active .chip-count { color: rgba(255,255,255,0.7); }
	.toolbar {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin-top: var(--space-2);
		flex-wrap: wrap;
	}
	.sort-select {
		padding: 5px 10px;
		min-height: 32px;
		border: 1px solid var(--fb-border);
		border-radius: 6px;
		background: var(--fb-surface);
		font-size: 0.8125rem;
		font-family: var(--font-body);
		text-transform: none;
		letter-spacing: normal;
		color: var(--fb-text);
	}
	.sort-select:focus { outline: none; border-color: var(--fb-accent); box-shadow: 0 0 0 2px var(--fb-accent-ring); }
	.view-toggle { display: flex; margin-left: auto; border: 1px solid var(--fb-border); border-radius: 6px; overflow: hidden; }
	.view-btn {
		padding: 6px 8px;
		min-width: 36px;
		min-height: 32px;
		background: var(--fb-surface);
		border: none;
		color: var(--fb-text-tertiary);
		display: flex;
		align-items: center;
		justify-content: center;
		transition: all 0.15s;
	}
	.view-btn:not(:last-child) { border-right: 1px solid var(--fb-border); }
	.view-btn.active { background: var(--fb-accent); color: white; }
	.view-btn:hover:not(.active) { background: var(--fb-accent-subtle); color: var(--fb-text); }
	.active-filters {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin-top: var(--space-2);
		flex-wrap: wrap;
		font-size: 0.8125rem;
	}
	.filter-count { color: var(--fb-text-tertiary); }
	.filter-tag {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		padding: 2px var(--space-2);
		background: var(--fb-accent-subtle);
		color: var(--fb-text);
		border-radius: var(--radius-sm);
		font-size: 0.8125rem;
	}
	.filter-remove, .clear-all { background: none; border: none; }
	.filter-remove { color: var(--fb-text-secondary); font-size: var(--text-sm); line-height: 1; padding: 4px 6px; min-width: 28px; min-height: 28px; display: inline-flex; align-items: center; justify-content: center; opacity: 0.7; }
	.filter-remove:hover { opacity: 1; }
	.clear-all { color: var(--fb-accent); font-size: 0.8125rem; text-decoration: none; font-weight: 500; padding: 6px 8px; min-height: 36px; display: inline-flex; align-items: center; }
	.clear-all:hover { text-decoration: underline; }
	.toggles { display: flex; align-items: center; gap: var(--space-3); }
	.switch-label { display: flex; align-items: center; gap: 0.35rem; font-size: 0.8125rem; color: var(--fb-text-secondary); cursor: pointer; user-select: none; }
	.switch {
		position: relative; width: 36px; height: 20px; border-radius: 999px; border: none; padding: 0; cursor: pointer;
		background: var(--fb-border); transition: background 0.2s;
	}
	.switch.on { background: var(--fb-accent); }
	.switch-thumb {
		position: absolute; top: 3px; left: 3px; width: 14px; height: 14px;
		border-radius: 50%; background: white; transition: transform 0.2s;
	}
	.switch.on .switch-thumb { transform: translateX(16px); }
	@media (max-width: 639px) {
		.chip, .tool-chip { min-height: 36px; }
		.sort-select { min-height: 36px; }
		.view-btn { min-height: 36px; min-width: 40px; }
	}
</style>
