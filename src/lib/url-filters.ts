import { ALL_CATEGORIES } from './categories'
import type { Category, SortOption, ViewMode } from './types'

export type UrlFilterState = {
  search: string
  activeCategory: Category | null
  sort: SortOption
  photosOnly: boolean
  authorFilter: string | null
  viewMode: ViewMode
}

const VALID_SORTS: SortOption[] = ['newest', 'oldest']
const VALID_VIEWS: ViewMode[] = ['grid', 'list', 'feed']

const DEFAULTS: UrlFilterState = {
  search: '',
  activeCategory: null,
  sort: 'newest',
  photosOnly: false,
  authorFilter: null,
  viewMode: 'grid',
}

export function parseFiltersFromUrl(sp: URLSearchParams): UrlFilterState {
  const rawCategory = sp.get('category')
  const rawSort = sp.get('sort')
  const rawView = sp.get('view')
  return {
    search: sp.get('q')?.trim() ?? '',
    activeCategory:
      rawCategory && ALL_CATEGORIES.includes(rawCategory as Category)
        ? (rawCategory as Category)
        : null,
    sort:
      rawSort && VALID_SORTS.includes(rawSort as SortOption) ? (rawSort as SortOption) : 'newest',
    photosOnly: sp.get('photos') === '1',
    authorFilter: sp.get('author')?.trim() || null,
    viewMode: rawView && VALID_VIEWS.includes(rawView as ViewMode) ? (rawView as ViewMode) : 'grid',
  }
}

export function serializeFiltersToUrl(state: UrlFilterState): string {
  const params = new URLSearchParams()
  if (state.search.trim()) params.set('q', state.search.trim())
  if (state.activeCategory) params.set('category', state.activeCategory)
  if (state.sort !== DEFAULTS.sort) params.set('sort', state.sort)
  if (state.photosOnly) params.set('photos', '1')
  if (state.authorFilter) params.set('author', state.authorFilter)
  if (state.viewMode !== DEFAULTS.viewMode) params.set('view', state.viewMode)
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}
