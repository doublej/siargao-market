<script lang="ts">
import { highlightText } from '$lib/search'
import type { Comment } from '$lib/types'

type Props = { comments: Comment[]; searchQuery: string }
const { comments, searchQuery }: Props = $props()
</script>

<div class="comments">
	{#each comments as c (c.comment_id)}
		<div class="comment">
			<span class="comment-author">{c.author}</span>
			<p class="comment-text">{@html highlightText(c.text, searchQuery)}</p>
		</div>
	{/each}
</div>

<style>
	.comments {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		padding-top: var(--space-2);
		border-top: 1px solid var(--color-border);
		margin-top: var(--space-2);
	}
	.comment {
		padding: var(--space-2);
		background: var(--color-sand);
		border-radius: var(--radius-sm);
	}
	.comment-author {
		font-family: var(--font-body);
		font-size: var(--text-xs);
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: var(--tracking-wide);
		color: var(--color-text);
	}
	.comment-text {
		font-family: var(--font-body);
		font-size: var(--text-sm);
		color: var(--color-text);
		line-height: 1.4;
		margin-top: 2px;
	}
</style>
