import { CATEGORY_META } from './categories'
import type { Category, Post } from './types'

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function matchesSearch(post: Post, query: string, showTranslated: boolean): boolean {
  if (!query) return true
  const q = query.toLowerCase()
  const display = showTranslated ? post.translated_text || post.text : post.text
  if (display.toLowerCase().includes(q)) return true
  if (post.text.toLowerCase().includes(q)) return true
  if (post.author.toLowerCase().includes(q)) return true
  const cat = (post.category || 'other') as Category
  const label = CATEGORY_META[cat]?.label ?? cat
  if (label.toLowerCase().includes(q)) return true
  return post.comments.some((c) => c.text.toLowerCase().includes(q))
}

export function highlightText(text: string, query: string): string {
  const escaped = escapeHtml(text)
  if (!query) return escaped
  const pattern = escapeRegex(query)
  return escaped.replace(new RegExp(pattern, 'gi'), (match) => `<mark>${match}</mark>`)
}
