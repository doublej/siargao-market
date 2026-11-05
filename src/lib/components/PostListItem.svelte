<script lang="ts">
import { CATEGORY_META } from '$lib/categories'
import CommentList from '$lib/components/CommentList.svelte'
import PostActions from '$lib/components/PostActions.svelte'
import { highlightText } from '$lib/search'
import { BADGE_COLORS, formatTimeAgo } from '$lib/types'
import type { Category, Post } from '$lib/types'

type Props = {
  post: Post
  showTranslated: boolean
  duotone: boolean
  searchQuery: string
  authorPostCount: number
  onImageClick: (post: Post, startIndex?: number) => void
  onScreenshotClick: (post: Post) => void
  onAuthorClick: (author: string) => void
}
const {
  post,
  showTranslated,
  duotone,
  searchQuery,
  authorPostCount,
  onImageClick,
  onScreenshotClick,
  onAuthorClick,
}: Props = $props()

const displayText = $derived(showTranslated ? post.translated_text || post.text : post.text)
const category = $derived((post.category || 'other') as Category)
const categoryLabel = $derived(CATEGORY_META[category]?.label ?? category)
const truncatedText = $derived(
  displayText.length > 100 ? `${displayText.slice(0, 100)}...` : displayText,
)
const highlightedText = $derived(highlightText(truncatedText, searchQuery))
const highlightedAuthor = $derived(highlightText(post.author, searchQuery))
const highlightedCategory = $derived(highlightText(categoryLabel, searchQuery))
const timeAgo = $derived(formatTimeAgo(post.timestamp))
const hasImage = $derived(post.image_urls.length > 0)
// biome-ignore lint/style/useConst: Svelte $state requires let
let commentsOpen = $state(false)
</script>

<article class="list-row" class:text-only={!hasImage}>
	<span class="badge" style:background={BADGE_COLORS[category]}>{@html highlightedCategory}</span>
	<span class="title-area">
		<p class="title">{@html highlightedText}</p>
		{#if hasImage}
			<span class="thumbs">
				{#each post.image_urls as url, i}
					<button class="thumb" class:duotone type="button" onclick={() => onImageClick(post, i)}>
						<img src={url} alt="" loading="lazy" />
					</button>
				{/each}
			</span>
		{/if}
	</span>

	<button class="author-btn" type="button" onclick={() => onAuthorClick(post.author)}>
		{@html highlightedAuthor}
		{#if authorPostCount > 1}
			<span class="author-count">{authorPostCount}</span>
		{/if}
	</button>

	{#if timeAgo}
		<span class="time" title={post.timestamp}>{timeAgo}</span>
	{/if}

	<span class="row-meta">
		{#if post.comments.length > 0}
			<button class="comment-toggle" type="button" onclick={() => (commentsOpen = !commentsOpen)}>
				<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
				</svg>
				{post.comments.length}
			</button>
		{/if}

		{#if post.has_screenshot}
			<button class="screenshot-btn" type="button" onclick={() => onScreenshotClick(post)} title="View screenshot">
				<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<rect x="3" y="3" width="18" height="18" rx="2" />
					<circle cx="8.5" cy="8.5" r="1.5" />
					<path d="m21 15-5-5L5 21" />
				</svg>
			</button>
		{/if}

		{#if post.post_url}
			<a class="fb-link" href={post.post_url} target="_blank" rel="noopener">&rarr;</a>
		{/if}
	</span>

	<span class="row-actions">
		<PostActions postId={post.post_id} size={12} compact />
	</span>

	{#if commentsOpen && post.comments.length > 0}
		<div class="comments-area">
			<CommentList comments={post.comments} {searchQuery} />
		</div>
	{/if}
</article>

<style>
	.list-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 10px 12px;
		min-height: 48px;
		position: relative;
		border-bottom: 1px solid var(--color-border);
		transition: background 0.15s;
		flex-wrap: wrap;
		font-family: var(--font-body);
		font-size: var(--text-xs);
		text-transform: uppercase;
		letter-spacing: var(--tracking-wide);
		color: var(--color-text-muted);
	}
	.list-row:last-child { border-bottom: none; }
	.list-row:hover { background: var(--color-sand); }
	.list-row.text-only { border-left: 3px solid var(--color-coral); }
	.thumbs {
		display: inline-flex;
		gap: 3px;
		align-items: center;
		flex-shrink: 0;
	}
	.thumb {
		width: 32px;
		height: 32px;
		border-radius: var(--radius-sm);
		overflow: hidden;
		flex-shrink: 0;
		border: none;
		padding: 0;
		background: none;
		cursor: pointer;
	}
	.thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: filter 0.4s ease;
	}
	.thumb.duotone img { filter: grayscale(1) sepia(0.4) saturate(1.2) brightness(1.05); }
	.thumb.duotone:hover img { filter: none; }
	.badge {
		display: inline-block;
		color: white;
		font-family: var(--font-body);
		font-size: 0.6rem;
		font-weight: 600;
		padding: 1px 5px;
		border-radius: var(--radius-sm);
		text-transform: uppercase;
		letter-spacing: var(--tracking-wide);
		flex-shrink: 0;
	}
	.title-area {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.title {
		min-width: 0;
		flex: 1;
		font-family: var(--font-display);
		font-size: var(--text-sm);
		font-weight: 700;
		letter-spacing: var(--tracking-tight);
		line-height: 1.3;
		color: var(--color-text);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		text-transform: none;
	}
	.author-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.2rem;
		background: none;
		border: none;
		padding: 0;
		color: inherit;
		font: inherit;
		text-transform: inherit;
		letter-spacing: inherit;
		cursor: pointer;
		transition: color 0.15s;
		max-width: 120px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		flex-shrink: 0;
	}
	.author-btn:hover { color: var(--color-coral); }
	.author-count {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 0.9rem;
		height: 0.9rem;
		padding: 0 0.2rem;
		font-size: 0.5rem;
		font-weight: 700;
		line-height: 1;
		color: white;
		background: var(--color-text-muted);
		border-radius: 999px;
		transition: background 0.15s;
	}
	.author-btn:hover .author-count { background: var(--color-coral); }
	.time {
		flex-shrink: 0;
		width: 3.5rem;
		text-align: right;
	}
	.comment-toggle {
		display: inline-flex;
		align-items: center;
		gap: 0.15rem;
		color: var(--color-text-muted);
		background: none;
		border: none;
		padding: 0;
		font-size: inherit;
		font-family: inherit;
		text-transform: inherit;
		letter-spacing: inherit;
		cursor: pointer;
		transition: color 0.15s;
		flex-shrink: 0;
	}
	.comment-toggle:hover { color: var(--color-coral); }
	.screenshot-btn {
		display: inline-flex;
		align-items: center;
		color: var(--color-coral);
		background: none;
		border: none;
		padding: 0;
		opacity: 0.7;
		transition: opacity 0.15s;
		flex-shrink: 0;
	}
	.screenshot-btn:hover { opacity: 1; }
	.fb-link {
		color: var(--color-coral);
		font-size: var(--text-sm);
		flex-shrink: 0;
		text-decoration: none;
	}
	.row-meta {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		flex-shrink: 0;
	}
	.row-actions {
		display: none;
		align-items: center;
		flex-shrink: 0;
	}
	.list-row:hover .row-actions { display: inline-flex; }
	.comments-area {
		flex-basis: 100%;
		padding-top: 6px;
	}

	@media (max-width: 639px) {
		.thumb {
			width: 28px;
			height: 28px;
		}
		.author-btn { display: none; }
		.row-actions { display: inline-flex; }
	}
</style>
