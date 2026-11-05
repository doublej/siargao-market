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
  displayText.length > 120 ? `${displayText.slice(0, 120)}...` : displayText,
)
const highlightedText = $derived(highlightText(truncatedText, searchQuery))
const highlightedAuthor = $derived(highlightText(post.author, searchQuery))
const highlightedCategory = $derived(highlightText(categoryLabel, searchQuery))
const timeAgo = $derived(formatTimeAgo(post.timestamp))
const imageCount = $derived(post.image_urls.length)
const gridImages = $derived(post.image_urls.slice(0, 4))
const overflow = $derived(imageCount - 4)
// biome-ignore lint/style/useConst: Svelte $state requires let
let commentsOpen = $state(false)
let isPortrait = $state(false)

function handleImageLoad(e: Event) {
  if (imageCount !== 1) return
  const img = e.target as HTMLImageElement
  if (img.naturalHeight / img.naturalWidth > 1.3) isPortrait = true
}
</script>

<article class="card" class:text-only={imageCount === 0} class:portrait-overlay={isPortrait}>
	{#if imageCount > 0}
		<button
			class="card-image grid-{Math.min(imageCount, 4)}"
			class:duotone
			type="button"
			onclick={() => onImageClick(post)}
		>
			{#each gridImages as url, i}
				{#if i === 3 && overflow > 0}
					<div class="grid-cell">
						<img src={url} alt="" loading="lazy" />
						<span class="image-count">+{overflow}</span>
					</div>
				{:else}
					<img src={url} alt="" loading="lazy" onload={i === 0 ? handleImageLoad : undefined} />
				{/if}
			{/each}
		</button>
	{/if}

	<div class="card-body">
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
	.card {
		background: var(--color-card);
		border-radius: var(--radius);
		box-shadow: var(--shadow-card);
		overflow: hidden;
		transition: box-shadow 0.2s;
		animation: fadeIn 0.3s ease-out both;
	}
	.card:hover {
		box-shadow: var(--shadow-hover);
	}
	.card-image {
		overflow: hidden;
		position: relative;
		width: 100%;
		border: none;
		padding: 0;
		background: none;
		display: grid;
		gap: 2px;
	}
	.card-image.grid-1 { grid-template-columns: 1fr; }
	.card-image.grid-2 { grid-template-columns: 1fr 1fr; }
	.card-image.grid-3 {
		grid-template-columns: 1fr 1fr;
		grid-template-rows: 1fr 1fr;
	}
	.card-image.grid-3 img:first-child { grid-row: 1 / -1; }
	.card-image.grid-4 {
		grid-template-columns: 1fr 1fr;
		grid-template-rows: 1fr 1fr;
	}
	.card-image img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
		transition: filter 0.4s ease;
	}
	.card-image.duotone img { filter: grayscale(1) sepia(0.4) saturate(1.2) brightness(1.05); }
	.card-image.grid-1 img { height: auto; object-fit: initial; }
	.card-image:not(.grid-1) img { aspect-ratio: 1; }
	.card-image:not(.grid-1).grid-3 img:first-child { aspect-ratio: auto; }
	.card-image.duotone:hover img { filter: none; }
	.card-image::after {
		content: "";
		position: absolute;
		inset: 0;
		pointer-events: none;
		opacity: 0.04;
		background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E");
	}
	.card.text-only { border-left: 3px solid var(--color-coral); }
	.card.text-only .card-body { padding: var(--space-6) var(--space-5); }
	.card.text-only .text { font-size: var(--text-lg); line-height: 1.4; }
	.grid-cell { position: relative; overflow: hidden; }
	.grid-cell img { width: 100%; height: 100%; object-fit: cover; }
	.image-count {
		position: absolute;
		inset: 0;
		background: rgba(0, 0, 0, 0.45);
		color: white;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: var(--text-lg);
		font-weight: 700;
		font-family: var(--font-display);
	}
	.card-body { padding: var(--space-5); }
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
	/* Portrait overlay — single tall images */
	.card.portrait-overlay { position: relative; min-height: 300px; }
	.card.portrait-overlay .card-image.grid-1 img {
		max-height: 500px;
		object-fit: cover;
		object-position: top;
	}
	.card.portrait-overlay .card-body {
		position: absolute;
		bottom: 0;
		left: 0;
		right: 0;
		background: linear-gradient(
			to bottom,
			transparent 0%,
			rgba(255, 255, 255, 0.7) 30%,
			rgba(255, 255, 255, 0.92) 60%,
			var(--color-card) 100%
		);
	}
	.card.portrait-overlay .badge { box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15); }
	@media (max-width: 639px) {
		.card.portrait-overlay .card-image.grid-1 img { max-height: 350px; }
	}
</style>
