<script lang="ts">
import { flagPost, votePost } from '$lib/api'
import type { VoteSummary } from '$lib/types'
import { ChevronDown, ChevronUp, Flag, Share2 } from 'lucide-svelte'

type Props = {
  postId: string
  size?: number
  compact?: boolean
}
const { postId, size = 14, compact = false }: Props = $props()

let votes = $state<VoteSummary | null>(null)
let showFlagForm = $state(false)
// biome-ignore lint/style/useConst: Svelte bind: requires let
let flagReason = $state<'inaccurate' | 'inappropriate'>('inaccurate')
// biome-ignore lint/style/useConst: Svelte bind: requires let
let flagDetails = $state('')
let flagSent = $state(false)
let copied = $state(false)

async function vote(direction: 'up' | 'down') {
  votes = await votePost(postId, { direction })
}

async function submitFlag() {
  await flagPost(postId, { reason: flagReason, details: flagDetails || undefined })
  showFlagForm = false
  flagSent = true
}

function copyLink() {
  navigator.clipboard.writeText(`${window.location.origin}/post/${postId}`)
  copied = true
  setTimeout(() => {
    copied = false
  }, 1500)
}
</script>

<div class="vote-group" class:compact>
  <button class="vote-btn" type="button" onclick={() => vote('up')} title="Upvote">
    <ChevronUp {size} strokeWidth={2.5} />
  </button>
  <span class="vote-score">{votes?.score ?? 0}</span>
  <button class="vote-btn" type="button" onclick={() => vote('down')} title="Downvote">
    <ChevronDown {size} strokeWidth={2.5} />
  </button>
</div>

<button class="action-btn" class:compact type="button" onclick={() => (showFlagForm = !showFlagForm)} title="Flag post" disabled={flagSent}>
  <Flag size={size - 2} strokeWidth={2} />
</button>
<button class="action-btn" class:compact type="button" onclick={copyLink} title="Copy link">
  <Share2 size={size - 2} strokeWidth={2} />
  {#if copied}<span class="copied-tip">Copied!</span>{/if}
</button>

{#if showFlagForm}
  <div class="flag-form">
    <select class="flag-select" bind:value={flagReason}>
      <option value="inaccurate">Inaccurate</option>
      <option value="inappropriate">Inappropriate</option>
    </select>
    <input class="flag-input" type="text" bind:value={flagDetails} placeholder="Details (optional)" />
    <button class="flag-submit" type="button" onclick={submitFlag}>Submit</button>
  </div>
{/if}

<style>
  .vote-group {
    display: inline-flex;
    align-items: center;
    gap: 0.1rem;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    padding: 0 2px;
  }
  .vote-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    padding: 8px 6px;
    min-width: 36px;
    min-height: 36px;
    color: var(--color-text-muted);
    cursor: pointer;
    transition: color 0.15s;
  }
  .vote-btn:hover { color: var(--color-coral); }
  .vote-score {
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-text);
    min-width: 1.2rem;
    text-align: center;
  }
  .action-btn {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    padding: 8px;
    min-width: 36px;
    min-height: 36px;
    color: var(--color-text-muted);
    cursor: pointer;
    transition: color 0.15s;
  }
  .action-btn:hover { color: var(--color-coral); }
  .action-btn:disabled { opacity: 0.4; cursor: default; }
  .copied-tip {
    position: absolute;
    bottom: 100%;
    left: 50%;
    transform: translateX(-50%);
    font-size: 0.6rem;
    background: var(--color-text);
    color: white;
    padding: 1px 6px;
    border-radius: var(--radius-sm);
    white-space: nowrap;
  }
  .flag-form {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    margin-top: var(--space-2);
    flex-wrap: wrap;
    width: 100%;
  }
  .flag-select, .flag-input {
    font-size: 16px;
    font-family: var(--font-body);
    padding: 8px var(--space-2);
    min-height: 44px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-card);
  }
  .flag-input { flex: 1; min-width: 120px; }
  .flag-select:focus, .flag-input:focus { outline: none; border-color: var(--color-coral); }
  .flag-submit {
    font-size: var(--text-xs);
    padding: 8px var(--space-3);
    min-height: 44px;
    background: var(--color-coral);
    color: white;
    border: none;
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: background 0.15s;
  }
  .flag-submit:hover { background: #c07a6a; }
  .vote-group.compact { padding: 0 1px; }
  .vote-group.compact .vote-btn {
    padding: 4px 3px;
    min-width: unset;
    min-height: unset;
  }
  .vote-group.compact .vote-score { min-width: 0.8rem; }
  .action-btn.compact {
    padding: 4px;
    min-width: unset;
    min-height: unset;
  }
</style>
