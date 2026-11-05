import type {
  FlagItem,
  FlagRequest,
  FlagSummary,
  GroupPostsResult,
  Post,
  SinglePostResult,
  VoteRequest,
  VoteSummary,
} from './types'

const BASE = '/api'

async function json<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init)
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  return res.json()
}

export function fetchPosts(groupId: string): Promise<Post[]> {
  return json<GroupPostsResult>(`${BASE}/scrape/group/${groupId}?lang=en`).then((d) => d.posts)
}

export function screenshotUrl(groupId: string, postId: string): string {
  return `${BASE}/scrape/group/${groupId}/posts/${postId}/screenshot`
}

// --- Deeplink ---

export function getPost(postId: string): Promise<SinglePostResult> {
  return json(`${BASE}/posts/${encodeURIComponent(postId)}`)
}

// --- Flags ---

export function flagPost(postId: string, req: FlagRequest): Promise<FlagItem> {
  return json(`${BASE}/posts/${encodeURIComponent(postId)}/flag`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  })
}

export function getPostFlags(postId: string): Promise<FlagSummary> {
  return json(`${BASE}/posts/${encodeURIComponent(postId)}/flags`)
}

export function removeFlag(postId: string, flagId: number): Promise<{ deleted: boolean }> {
  return json(`${BASE}/posts/${encodeURIComponent(postId)}/flag/${flagId}`, {
    method: 'DELETE',
  })
}

// --- Votes ---

export function votePost(postId: string, req: VoteRequest): Promise<VoteSummary> {
  return json(`${BASE}/posts/${encodeURIComponent(postId)}/vote`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  })
}

export function getPostVotes(postId: string): Promise<VoteSummary> {
  return json(`${BASE}/posts/${encodeURIComponent(postId)}/votes`)
}

export function removeVote(postId: string, voteId: number): Promise<{ deleted: boolean }> {
  return json(`${BASE}/posts/${encodeURIComponent(postId)}/vote/${voteId}`, {
    method: 'DELETE',
  })
}
