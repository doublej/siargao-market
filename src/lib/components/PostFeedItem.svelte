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
  onImageClick: (post: Post) => void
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
  displayText.length > 300 ? `${displayText.slice(0, 300)}...` : displayText,
)
const highlightedText = $derived(highlightText(truncatedText, searchQuery))
const highlightedAuthor = $derived(highlightText(post.author, searchQuery))
const highlightedCategory = $derived(highlightText(categoryLabel, searchQuery))
const timeAgo = $derived(formatTimeAgo(post.timestamp))
const imageCount = $derived(post.image_urls.length)
// biome-ignore lint/style/useConst: Svelte $state requires let
let commentsOpen = $state(false)
</script>

<article class="feed-item" class:text-only={imageCount === 0}>
	{#if imageCount > 0}
		<button class="hero-image" class:duotone type="button" onclick={() => onImageClick(post)}>
			<img src={post.image_urls[0]} alt="" loading="lazy" />
			{#if imageCount > 1}
				<span class="image-count">+{imageCount - 1}</span>
			{/if}
		</button>
	{/if}

	<div class="feed-body">
		<span class="badge" style:background={BADGE_COLORS[category]}>{@html highlightedCategory}</span>
		<p class="text">{@html highlightedText}</p>
		<div class="meta">
			<button class="author-btn" type="button" onclick={() => onAuthorClick(post.author)}>
				{@html highlightedAuthor}
				{#if authorPostCount > 1}
					<span class="author-count">{authorPostCount}</span>
				{/if}
			</button>
			{#if timeAgo}
				<span class="time" title={post.timestamp}>{timeAgo}</span>
			{/if}
		</div>
		<div class="actions">
			<PostActions postId={post.post_id} />
			{#if post.comments.length > 0}
				<button class="comment-toggle" type="button" onclick={() => (commentsOpen = !commentsOpen)}>
					<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
					</svg>
					{post.comments.length}
				</button>
			{/if}
			{#if post.has_screenshot}
				<button class="screenshot-btn" type="button" onclick={() => onScreenshotClick(post)} title="View screenshot">
					<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<rect x="3" y="3" width="18" height="18" rx="2" />
						<circle cx="8.5" cy="8.5" r="1.5" />
						<path d="m21 15-5-5L5 21" />
					</svg>
					Screenshot
				</button>
			{/if}
			{#if post.post_url}
				<a class="fb-link" href={post.post_url} target="_blank" rel="noopener">
					View on Facebook
				</a>
			{/if}
		</div>
		{#if commentsOpen && post.comments.length > 0}
			<CommentList comments={post.comments} {searchQuery} />
		{/if}
	</div>
</article>

<style>
	.feed-item {
		background: var(--color-card);
		border-radius: var(--radius);
		box-shadow: var(--shadow-card);
		overflow: hidden;
		transition: box-shadow 0.2s;
		animation: fadeIn 0.3s ease-out both;
	}
	.feed-item:hover { box-shadow: var(--shadow-hover); }
	.feed-item.text-only { border-left: 3px solid var(--color-coral); }
	.feed-item.text-only .text { font-size: var(--text-lg); line-height: 1.4; }
	.hero-image {
		position: relative;
		width: 100%;
		border: none;
		padding: 0;
		background: none;
		display: block;
		overflow: hidden;
	}
	.hero-image img {
		width: 100%;
		max-height: 500px;
		object-fit: cover;
		display: block;
		transition: filter 0.4s ease;
	}
	.hero-image.duotone img { filter: grayscale(1) sepia(0.4) saturate(1.2) brightness(1.05); }
	.hero-image.duotone:hover img { filter: none; }
	.hero-image::after {
		content: "";
		position: absolute;
		inset: 0;
		pointer-events: none;
		opacity: 0.04;
		background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E");
	}
	.image-count {
		position: absolute;
		bottom: var(--space-3);
		right: var(--space-3);
		background: rgba(0, 0, 0, 0.55);
		color: white;
		font-size: var(--text-sm);
		font-weight: 700;
		font-family: var(--font-display);
		padding: 4px 10px;
		border-radius: var(--radius-sm);
	}
	.feed-body { padding: var(--space-5); }
	.badge {
		display: inline-block;
		color: white;
		font-family: var(--font-body);
		font-size: var(--text-xs);
		font-weight: 600;
		padding: 2px 8px;
		border-radius: var(--radius-sm);
		text-transform: uppercase;
		letter-spacing: var(--tracking-wide);
	}
	.text {
		margin-top: var(--space-2);
		font-family: var(--font-display);
		font-size: var(--text-md);
		font-weight: 700;
		letter-spacing: var(--tracking-tight);
		line-height: 1.35;
		color: var(--color-text);
	}
	.meta {
		margin-top: var(--space-3);
		display: flex;
		justify-content: space-between;
		font-family: var(--font-body);
		font-size: var(--text-xs);
		text-transform: uppercase;
		letter-spacing: var(--tracking-wide);
		color: var(--color-text-muted);
	}
	.author-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		background: none;
		border: none;
		padding: 0;
		color: inherit;
		font: inherit;
		text-transform: inherit;
		letter-spacing: inherit;
		cursor: pointer;
		transition: color 0.15s;
	}
	.author-btn:hover { color: var(--color-coral); }
	.author-count {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 1.1rem;
		height: 1.1rem;
		padding: 0 0.3rem;
		font-size: 0.6rem;
		font-weight: 700;
		line-height: 1;
		color: white;
		background: var(--color-text-muted);
		border-radius: 999px;
		transition: background 0.15s;
	}
	.author-btn:hover .author-count { background: var(--color-coral); }
	.actions {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		margin-top: var(--space-2);
		flex-wrap: wrap;
	}
	.comment-toggle {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		font-size: var(--text-xs);
		color: var(--color-text-muted);
		background: none;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		padding: 8px var(--space-2);
		min-height: 36px;
		transition: all 0.15s;
		cursor: pointer;
	}
	.comment-toggle:hover { border-color: var(--color-coral); color: var(--color-coral); }
	.screenshot-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		font-size: var(--text-xs);
		color: var(--color-coral);
		background: none;
		border: 1px solid var(--color-coral);
		border-radius: var(--radius-sm);
		padding: 8px var(--space-2);
		min-height: 36px;
		transition: all 0.15s;
	}
	.screenshot-btn:hover { background: var(--color-coral); color: white; }
	.fb-link {
		font-size: var(--text-xs);
		color: var(--color-coral);
		margin-left: auto;
		min-height: 36px;
		display: inline-flex;
		align-items: center;
	}
	@media (max-width: 639px) {
		.hero-image img { max-height: 350px; }
	}
</style>
