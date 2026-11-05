export type Comment = {
  comment_id: string
  author: string
  text: string
}

export type Post = {
  post_id: string
  author: string
  text: string
  translated_text: string | null
  category: string
  timestamp: string
  image_urls: string[]
  image_count: number
  has_screenshot: boolean
  post_url: string
  comments: Comment[]
}

export type GroupPostsResult = {
  group_id: string
  post_count: number
  posts: Post[]
}

export type Category =
  | 'for-sale'
  | 'wanted'
  | 'housing'
  | 'services'
  | 'jobs'
  | 'events'
  | 'food-dining'
  | 'transport'
  | 'community'
  | 'lost-found'
  | 'announcement'
  | 'other'

export type ViewMode = 'grid' | 'list' | 'feed'

export type SortOption = 'newest' | 'oldest'

export type FlagRequest = {
  reason: 'inaccurate' | 'inappropriate'
  details?: string
}

export type FlagItem = {
  id: number
  post_id: string
  reason: string
  details: string
  created_at: string
}

export type FlagSummary = {
  post_id: string
  total: number
  by_reason: Record<string, number>
  flags: FlagItem[]
}

export type VoteRequest = {
  direction: 'up' | 'down'
}

export type VoteSummary = {
  post_id: string
  upvotes: number
  downvotes: number
  score: number
}

export type SinglePostResult = {
  post: Post
  votes: VoteSummary
  flag_count: number
}

export const BADGE_COLORS: Record<Category, string> = {
  'for-sale': '#d4907e',
  wanted: '#c9956b',
  housing: '#8ba88a',
  services: '#9b8ab5',
  jobs: '#7e9ab5',
  events: '#c77dba',
  'food-dining': '#d4a76a',
  transport: '#6a9fb5',
  community: '#8a8a8a',
  'lost-found': '#b57e7e',
  announcement: '#7e7eb5',
  other: '#999999',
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
