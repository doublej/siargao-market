import type { GroupPostsResult, Post } from './types'

const BASE = 'http://localhost:8000'

export async function fetchPosts(groupId: string): Promise<Post[]> {
  const res = await fetch(`${BASE}/api/scrape/group/${groupId}?lang=en`)
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  const data: GroupPostsResult = await res.json()
  return data.posts
}
