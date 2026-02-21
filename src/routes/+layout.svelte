<script lang="ts">
import '../app.css'

type Props = { children: import('svelte').Snippet }
const { children }: Props = $props()
</script>

<header>
	<div class="header-inner">
		<div class="brand">
			<img src="/logo.svg" alt="" class="logo" width="40" height="40" />
			<div>
				<h1>Siargao Market</h1>
				<p class="tagline">Buy, sell, and trade on the island</p>
			</div>
		</div>
	</div>
</header>

<main>
	{@render children()}
</main>

<footer>
	<p>Siargao Market &middot; Community listings from Facebook groups</p>
</footer>

<style>
	header {
		background: linear-gradient(135deg, var(--color-ocean-dark), var(--color-ocean), var(--color-sky));
		color: white;
		padding: 1.5rem 1.5rem 1.25rem;
	}
	.header-inner {
		max-width: 1200px;
		margin: 0 auto;
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.logo {
		flex-shrink: 0;
	}
	header h1 {
		font-size: 1.75rem;
		font-weight: 800;
		letter-spacing: -0.02em;
		line-height: 1.1;
	}
	.tagline {
		font-size: 0.9rem;
		opacity: 0.85;
		margin-top: 0.15rem;
	}
	main {
		max-width: 1200px;
		margin: 0 auto;
		padding: 1.5rem;
	}
	footer {
		text-align: center;
		padding: 2rem 1rem;
		color: var(--color-text-muted);
		font-size: 0.8rem;
		border-top: 1px solid var(--color-border);
		margin-top: 2rem;
	}
	@media (max-width: 639px) {
		header {
			padding: 1rem 1rem 0.85rem;
		}
		header h1 {
			font-size: 1.35rem;
		}
		.tagline {
			font-size: 0.8rem;
		}
	}
</style>
