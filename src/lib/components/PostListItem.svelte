<script lang="ts">
import { categorise, extractPrice } from '$lib/categories'
import { BADGE_COLORS, formatTimeAgo } from '$lib/types'
import type { Category, Post } from '$lib/types'

type Props = { post: Post; onImageClick: (post: Post) => void }
const { post, onImageClick }: Props = $props()

const displayText = $derived(post.translated_text || post.text)
const category: Category = $derived(categorise(displayText))
const price = $derived(extractPrice(displayText))
const truncatedText = $derived(
  displayText.length > 160 ? `${displayText.slice(0, 160)}...` : displayText,
)
const timeAgo = $derived(formatTimeAgo(post.timestamp))
const hasImage = $derived(post.image_urls.length > 0)
</script>

<article class="list-card">
	{#if hasImage}
		<button class="thumb" type="button" onclick={() => onImageClick(post)}>
			<img src={post.image_urls[0]} alt="" loading="lazy" />
		</button>
	{:else}
		<div class="thumb placeholder">
			<svg width="24" height="24" viewBox="0 0 48 48" fill="none" aria-hidden="true">
				<path d="M4 36c4-4 8-12 16-12s8 6 12 6 6-2 12-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.4" />
			</svg>
		</div>
	{/if}

	<div class="list-body">
		<div class="top-row">
			<span class="badge" style:background={BADGE_COLORS[category]}>{category}</span>
			{#if price}
				<span class="price">{price}</span>
			{/if}
		</div>
		<p class="text">{truncatedText}</p>
		<div class="bottom-row">
			<span class="author">{post.author}</span>
			{#if timeAgo}
				<span class="sep">&middot;</span>
				<span class="time">{timeAgo}</span>
			{/if}
			{#if post.post_url}
				<a class="fb-link" href={post.post_url} target="_blank" rel="noopener">
					View on Facebook &rarr;
				</a>
			{/if}
		</div>
	</div>
</article>

<style>
	.list-card {
		display: flex;
		gap: 0.75rem;
		background: var(--color-card);
		border-radius: var(--radius);
		box-shadow: var(--shadow-card);
		padding: 0.75rem;
		transition: box-shadow 0.2s;
		animation: fadeSlideIn 0.3s ease-out both;
	}
	.list-card:hover {
		box-shadow: var(--shadow-hover);
	}
	.thumb {
		width: 80px;
		height: 80px;
		border-radius: var(--radius-sm);
		overflow: hidden;
		flex-shrink: 0;
		border: none;
		padding: 0;
		background: none;
	}
	.thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.thumb.placeholder {
		background: linear-gradient(135deg, var(--color-sand), var(--color-sand-dark));
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--color-driftwood);
	}
	.list-body {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.top-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.badge {
		display: inline-block;
		color: white;
		font-size: 0.65rem;
		font-weight: 600;
		padding: 1px 6px;
		border-radius: 999px;
		text-transform: uppercase;
		letter-spacing: 0.03em;
	}
	.price {
		font-weight: 700;
		font-size: 0.9rem;
		color: var(--color-ocean-dark);
	}
	.text {
		font-size: 0.85rem;
		line-height: 1.4;
		color: var(--color-text);
		overflow: hidden;
		text-overflow: ellipsis;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
	}
	.bottom-row {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		font-size: 0.75rem;
		color: var(--color-text-muted);
		margin-top: auto;
	}
	.sep {
		opacity: 0.5;
	}
	.fb-link {
		margin-left: auto;
		color: var(--color-ocean);
		font-size: 0.75rem;
		white-space: nowrap;
	}
</style>
