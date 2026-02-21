export type Post = {
  post_id: string
  author: string
  text: string
  translated_text: string | null
  timestamp: string
  image_urls: string[]
  post_url: string
}

export type GroupPostsResult = {
  group_id: string
  post_count: number
  posts: Post[]
}

export type Category = 'Housing' | 'Vehicles' | 'Services' | 'Jobs' | 'For Sale'

export type ViewMode = 'grid' | 'list'

export type SortOption = 'newest' | 'oldest' | 'price-asc' | 'price-desc'

export const BADGE_COLORS: Record<Category, string> = {
  Housing: '#1a8f8a',
  Vehicles: '#2563eb',
  Services: '#7c3aed',
  Jobs: '#e87040',
  'For Sale': '#2d7a4f',
}

export function formatTimeAgo(timestamp: string): string {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return ''
  const diff = Date.now() - date.getTime()
  if (diff < 0) return ''
  const mins = Math.floor(diff / 60_000)
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}
