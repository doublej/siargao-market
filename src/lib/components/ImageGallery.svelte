<script lang="ts">
import { fade } from 'svelte/transition'

type Props = { images: string[]; onClose: () => void }
const { images, onClose }: Props = $props()

let index = $state(0)

function prev() {
  index = (index - 1 + images.length) % images.length
}
function next() {
  index = (index + 1) % images.length
}
function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') onClose()
  if (e.key === 'ArrowLeft') prev()
  if (e.key === 'ArrowRight') next()
}
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="overlay" role="dialog" aria-label="Image gallery" transition:fade={{ duration: 150 }}>
	<button class="backdrop" type="button" onclick={onClose} aria-label="Close gallery"></button>

	<div class="gallery">
		{#key index}
			<img
				src={images[index]}
				alt="Post image {index + 1} of {images.length}"
				transition:fade={{ duration: 150 }}
			/>
		{/key}

		{#if images.length > 1}
			<button class="nav nav-prev" type="button" onclick={prev} aria-label="Previous image">
				&#8249;
			</button>
			<button class="nav nav-next" type="button" onclick={next} aria-label="Next image">
				&#8250;
			</button>
			<span class="counter">{index + 1} / {images.length}</span>
		{/if}
	</div>

	<button class="close" type="button" onclick={onClose} aria-label="Close gallery">
		&#10005;
	</button>
</div>

<style>
	.overlay {
		position: fixed;
		inset: 0;
		z-index: 1000;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.backdrop {
		position: absolute;
		inset: 0;
		background: rgba(0, 0, 0, 0.85);
		border: none;
		cursor: default;
	}
	.gallery {
		position: relative;
		max-width: 90vw;
		max-height: 85vh;
		z-index: 1;
	}
	.gallery img {
		max-width: 90vw;
		max-height: 85vh;
		object-fit: contain;
		border-radius: 8px;
	}
	.nav {
		position: absolute;
		top: 50%;
		transform: translateY(-50%);
		background: rgba(0, 0, 0, 0.5);
		color: white;
		border: none;
		font-size: 2rem;
		width: 48px;
		height: 48px;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.nav:hover {
		background: rgba(0, 0, 0, 0.7);
	}
	.nav-prev {
		left: -60px;
	}
	.nav-next {
		right: -60px;
	}
	.counter {
		position: absolute;
		bottom: -32px;
		left: 50%;
		transform: translateX(-50%);
		color: white;
		font-size: 0.875rem;
	}
	.close {
		position: absolute;
		top: 16px;
		right: 16px;
		background: rgba(0, 0, 0, 0.5);
		color: white;
		border: none;
		font-size: 1.25rem;
		width: 40px;
		height: 40px;
		border-radius: 50%;
		z-index: 2;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.close:hover {
		background: rgba(0, 0, 0, 0.7);
	}
	@media (max-width: 639px) {
		.nav-prev {
			left: 8px;
		}
		.nav-next {
			right: 8px;
		}
		.nav {
			width: 40px;
			height: 40px;
			font-size: 1.5rem;
		}
	}
</style>
