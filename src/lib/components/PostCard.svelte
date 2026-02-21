<script lang="ts">
import { categorise, extractPrice } from '$lib/categories'
import { BADGE_COLORS, formatTimeAgo } from '$lib/types'
import type { Category, Post } from '$lib/types'

type Props = { post: Post; onImageClick: (post: Post) => void }
const { post, onImageClick }: Props = $props()

const displayText = $derived(post.translated_text || post.text)
const isTranslated = $derived(post.translated_text != null && post.translated_text !== post.text)
const category: Category = $derived(categorise(displayText))
const price = $derived(extractPrice(displayText))
const truncatedText = $derived(
  displayText.length > 120 ? `${displayText.slice(0, 120)}...` : displayText,
)
const truncatedOriginal = $derived(
  isTranslated && post.text.length > 120 ? `${post.text.slice(0, 120)}...` : post.text,
)
const timeAgo = $derived(formatTimeAgo(post.timestamp))

// biome-ignore lint/style/useConst: Svelte $state rune requires let for reactivity
let showOriginal = $state(false)
</script>

<article class="card">
	{#if post.image_urls.length > 0}
		<button class="card-image" type="button" onclick={() => onImageClick(post)}>
			<img src={post.image_urls[0]} alt="" loading="lazy" />
			{#if post.image_urls.length > 1}
				<span class="image-count">+{post.image_urls.length - 1}</span>
			{/if}
		</button>
	{:else}
		<div class="card-image placeholder">
			<svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
				<path d="M4 36c4-4 8-12 16-12s8 6 12 6 6-2 12-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.4" />
				<path d="M32 8c1 0 2 1 2 3s-3 8-3 8-3-6-3-8 2-3 4-3z" fill="currentColor" opacity="0.3" />
				<path d="M34 11c2-2 4-2 5 0s-1 8-3 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity="0.25" />
			</svg>
		</div>
	{/if}

	<div class="card-body">
		<div class="badge-row">
			<span class="badge" style:background={BADGE_COLORS[category]}>{category}</span>
			{#if price}
				<span class="price">{price}</span>
			{/if}
		</div>
		<p class="text">{showOriginal ? truncatedOriginal : truncatedText}</p>
		{#if isTranslated}
			<button class="translate-toggle" type="button" onclick={() => (showOriginal = !showOriginal)}>
				{showOriginal ? 'Show translation' : 'Show original'}
			</button>
		{/if}
		<div class="meta">
			<span class="author">{post.author}</span>
			{#if timeAgo}
				<span class="time">{timeAgo}</span>
			{/if}
		</div>
		{#if post.post_url}
			<a class="fb-link" href={post.post_url} target="_blank" rel="noopener">
				View on Facebook
			</a>
		{/if}
	</div>
</article>

<style>
	.card {
		background: var(--color-card);
		border-radius: var(--radius);
		box-shadow: var(--shadow-card);
		overflow: hidden;
		transition: box-shadow 0.2s, transform 0.2s;
		animation: fadeSlideIn 0.3s ease-out both;
	}
	.card:hover {
		box-shadow: var(--shadow-hover);
		transform: translateY(-2px);
	}
	.card-image {
		aspect-ratio: 4 / 3;
		overflow: hidden;
		position: relative;
		width: 100%;
		border: none;
		padding: 0;
		background: none;
	}
	.card-image img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.3s ease;
	}
	.card-image:hover img {
		transform: scale(1.03);
	}
	.card-image.placeholder {
		background: linear-gradient(135deg, var(--color-sand), var(--color-sand-dark));
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--color-driftwood);
	}
	.image-count {
		position: absolute;
		bottom: 8px;
		right: 8px;
		background: rgba(0, 0, 0, 0.5);
		backdrop-filter: blur(4px);
		color: white;
		padding: 2px 10px;
		border-radius: 999px;
		font-size: 0.75rem;
	}
	.card-body {
		padding: 1rem;
	}
	.badge-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-top: -1.25rem;
		position: relative;
		z-index: 1;
	}
	.badge {
		display: inline-block;
		color: white;
		font-size: 0.7rem;
		font-weight: 600;
		padding: 2px 8px;
		border-radius: 999px;
		text-transform: uppercase;
		letter-spacing: 0.03em;
	}
	.price {
		font-weight: 700;
		font-size: 0.95rem;
		color: var(--color-ocean-dark);
	}
	.text {
		margin-top: 0.5rem;
		font-size: 0.9rem;
		line-height: 1.5;
		color: var(--color-text);
	}
	.translate-toggle {
		background: none;
		border: none;
		padding: 0;
		margin-top: 0.25rem;
		font-size: 0.75rem;
		color: var(--color-ocean);
		cursor: pointer;
	}
	.translate-toggle:hover {
		text-decoration: underline;
	}
	.meta {
		margin-top: 0.75rem;
		display: flex;
		justify-content: space-between;
		font-size: 0.8rem;
		color: var(--color-text-muted);
	}
	.fb-link {
		display: inline-block;
		margin-top: 0.5rem;
		font-size: 0.8rem;
		color: var(--color-ocean);
	}
</style>
