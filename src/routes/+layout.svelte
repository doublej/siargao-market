<script lang="ts">
import '../app.css'

type Props = { children: import('svelte').Snippet }
const { children }: Props = $props()
</script>

<main>
	{@render children()}
</main>

<footer>
	<p>Siargao Market &middot; Community listings from Facebook groups</p>
</footer>

<style>
	main {
		padding: 0 var(--space-4);
	}
	footer {
		text-align: center;
		padding: var(--space-6) var(--space-4);
		padding-bottom: max(var(--space-6), env(safe-area-inset-bottom));
		color: var(--color-text-muted);
		font-family: var(--font-body);
		font-size: var(--text-xs);
		text-transform: uppercase;
		letter-spacing: var(--tracking-wide);
		border-top: 1px solid var(--color-border);
		margin-top: var(--space-6);
	}
	@media (max-width: 639px) {
		main {
			padding-left: max(var(--space-3), env(safe-area-inset-left));
			padding-right: max(var(--space-3), env(safe-area-inset-right));
		}
	}
</style>
