import type { Category } from './types'

export const CATEGORY_META: Record<Category, { label: string }> = {
  'for-sale': { label: 'For Sale' },
  wanted: { label: 'Wanted' },
  housing: { label: 'Housing' },
  services: { label: 'Services' },
  jobs: { label: 'Jobs' },
  events: { label: 'Events' },
  'food-dining': { label: 'Food & Dining' },
  transport: { label: 'Transport' },
  community: { label: 'Community' },
  'lost-found': { label: 'Lost & Found' },
  announcement: { label: 'Announcement' },
  other: { label: 'Other' },
}

export const ALL_CATEGORIES: Category[] = [
  'for-sale',
  'wanted',
  'housing',
  'services',
  'jobs',
  'events',
  'food-dining',
  'transport',
  'community',
  'lost-found',
  'announcement',
  'other',
]
