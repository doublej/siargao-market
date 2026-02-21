import type { Category } from './types'

const CATEGORY_KEYWORDS: [Category, string[]][] = [
  ['Housing', ['rent', 'apartment', 'room', 'house', 'villa', 'condo', 'studio']],
  ['Vehicles', ['motorbike', 'scooter', 'car', 'bike', 'motorcycle']],
  ['Services', ['service', 'repair', 'cleaning', 'massage', 'lesson', 'tour']],
  ['Jobs', ['hiring', 'job', 'position', 'looking for staff', 'work']],
]

export const CATEGORY_META: Record<Category, string> = {
  Housing: '\u{1F3E0}',
  Vehicles: '\u{1F6F5}',
  Services: '\u{1F527}',
  Jobs: '\u{1F4BC}',
  'For Sale': '\u{1F3F7}\uFE0F',
}

export function categorise(text: string): Category {
  const lower = text.toLowerCase()
  for (const [category, keywords] of CATEGORY_KEYWORDS) {
    if (keywords.some((kw) => lower.includes(kw))) return category
  }
  return 'For Sale'
}

const PRICE_RE = /(?:PHP|₱|P)\s?([\d,]+(?:\.\d{2})?)/i

export function extractPrice(text: string): string | null {
  const match = text.match(PRICE_RE)
  if (!match) return null
  return `₱${match[1]}`
}

export function extractPriceNumeric(text: string): number | null {
  const match = text.match(PRICE_RE)
  if (!match) return null
  return Number(match[1].replace(/,/g, ''))
}

export const ALL_CATEGORIES: Category[] = ['Housing', 'Vehicles', 'Services', 'Jobs', 'For Sale']
