<script lang="ts">
</script>

<div class="skeleton">
	<div class="skeleton-image"></div>
	<div class="skeleton-body">
		<div class="skeleton-line short"></div>
		<div class="skeleton-line"></div>
		<div class="skeleton-line medium"></div>
	</div>
</div>

<style>
	.skeleton {
		background: var(--color-card);
		border-radius: var(--radius);
		box-shadow: var(--shadow-card);
		overflow: hidden;
	}
	.skeleton-image {
		height: 200px;
		background: linear-gradient(90deg, var(--color-sand) 25%, var(--color-sand-warm) 50%, var(--color-sand) 75%);
		background-size: 200% 100%;
		animation: shimmer 1.5s infinite;
	}
	.skeleton-body {
		padding: var(--space-4);
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}
	.skeleton-line {
		height: 0.75rem;
		border-radius: var(--radius-sm);
		background: linear-gradient(90deg, var(--color-sand) 25%, var(--color-sand-warm) 50%, var(--color-sand) 75%);
		background-size: 200% 100%;
		animation: shimmer 1.5s infinite;
		width: 100%;
	}
	.skeleton-line.short {
		width: 35%;
	}
	.skeleton-line.medium {
		width: 60%;
	}
	@keyframes shimmer {
		0% { background-position: 200% 0; }
		100% { background-position: -200% 0; }
	}
</style>
