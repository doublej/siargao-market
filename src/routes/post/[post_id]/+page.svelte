<script lang="ts">
import PostCard from '$lib/components/PostCard.svelte'
import type { PageData } from './$types'

const { data }: { data: PageData } = $props()
</script>

<div class="detail">
  <a class="back-link" href="/">&larr; Back to market</a>
  <PostCard
    post={data.result.post}
    showTranslated={true}
    duotone={true}
    searchQuery=""
    authorPostCount={1}
    onImageClick={() => {}}
    onScreenshotClick={() => {}}
    onAuthorClick={() => {}}
  />
</div>

<style>
  .detail {
    max-width: 640px;
    margin: 0 auto;
  }
  .back-link {
    display: inline-block;
    margin-bottom: var(--space-4);
    color: var(--color-coral);
    font-family: var(--font-body);
    font-size: var(--text-sm);
    text-decoration: none;
  }
  .back-link:hover {
    text-decoration: underline;
  }
</style>
