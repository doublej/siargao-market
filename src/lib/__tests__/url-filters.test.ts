import { describe, expect, it } from 'vitest'
import { parseFiltersFromUrl, serializeFiltersToUrl } from '../url-filters'
import type { UrlFilterState } from '../url-filters'

const DEFAULTS: UrlFilterState = {
  search: '',
  activeCategory: null,
  sort: 'newest',
  photosOnly: false,
  authorFilter: null,
  viewMode: 'grid',
}

describe('parseFiltersFromUrl', () => {
  it('returns defaults for empty params', () => {
    expect(parseFiltersFromUrl(new URLSearchParams())).toEqual(DEFAULTS)
  })

  it('parses all valid params', () => {
    const sp = new URLSearchParams(
      'q=surfboard&category=for-sale&sort=oldest&photos=1&author=Juan&view=feed',
    )
    expect(parseFiltersFromUrl(sp)).toEqual({
      search: 'surfboard',
      activeCategory: 'for-sale',
      sort: 'oldest',
      photosOnly: true,
      authorFilter: 'Juan',
      viewMode: 'feed',
    })
  })

  it('falls back to defaults for invalid values', () => {
    const sp = new URLSearchParams('category=bogus&sort=invalid&photos=yes')
    const result = parseFiltersFromUrl(sp)
    expect(result.activeCategory).toBeNull()
    expect(result.sort).toBe('newest')
    expect(result.photosOnly).toBe(false)
  })

  it('trims search and author', () => {
    const sp = new URLSearchParams('q=%20hello%20&author=%20Bob%20')
    const result = parseFiltersFromUrl(sp)
    expect(result.search).toBe('hello')
    expect(result.authorFilter).toBe('Bob')
  })

  it('returns null author for whitespace-only', () => {
    const sp = new URLSearchParams('author=%20%20')
    expect(parseFiltersFromUrl(sp).authorFilter).toBeNull()
  })
})

describe('serializeFiltersToUrl', () => {
  it('returns empty string for all defaults', () => {
    expect(serializeFiltersToUrl(DEFAULTS)).toBe('')
  })

  it('serialises non-default values', () => {
    const state: UrlFilterState = {
      search: 'motorbike',
      activeCategory: 'transport',
      sort: 'oldest',
      photosOnly: true,
      authorFilter: 'Maria',
      viewMode: 'grid',
    }
    const qs = serializeFiltersToUrl(state)
    const sp = new URLSearchParams(qs)
    expect(sp.get('q')).toBe('motorbike')
    expect(sp.get('category')).toBe('transport')
    expect(sp.get('sort')).toBe('oldest')
    expect(sp.get('photos')).toBe('1')
    expect(sp.get('author')).toBe('Maria')
  })

  it('omits default sort from URL', () => {
    const state = { ...DEFAULTS, sort: 'newest' as const }
    expect(serializeFiltersToUrl(state)).toBe('')
  })
})

describe('round-trip', () => {
  it('serialise then parse returns same state', () => {
    const state: UrlFilterState = {
      search: 'villa',
      activeCategory: 'housing',
      sort: 'oldest',
      photosOnly: false,
      authorFilter: 'Test User',
      viewMode: 'grid',
    }
    const qs = serializeFiltersToUrl(state)
    expect(parseFiltersFromUrl(new URLSearchParams(qs))).toEqual(state)
  })

  it('defaults round-trip cleanly', () => {
    const qs = serializeFiltersToUrl(DEFAULTS)
    expect(parseFiltersFromUrl(new URLSearchParams(qs))).toEqual(DEFAULTS)
  })
})
