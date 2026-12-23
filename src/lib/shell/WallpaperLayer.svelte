<script lang="ts">
	import { wallpaper, wallpaperBlur, wallpaperDim, wallpaperFit } from '@lotexiu/atlas/core/wallpaper';
	import { deskTheme } from '@lotexiu/atlas/themes/engine';
	import { fromReactive } from '@lotexiu/svelte';

	const current = fromReactive(wallpaper);
	const dim = fromReactive(wallpaperDim);
	const blur = fromReactive(wallpaperBlur);
	const fit = fromReactive(wallpaperFit);
	const adjustments = fromReactive(deskTheme.activeAdjustments);
	let video: HTMLVideoElement | null = $state(null);

	const mediaStyle = $derived(
		`position: absolute; inset: 0; width: 100%; height: 100%; object-fit: ${fit.current === 'contain' ? 'contain' : 'cover'};${blur.current > 0 ? ` filter: blur(${blur.current}px); transform: scale(1.06);` : ''}`
	);

	$effect(() => {
		if (video === null) return;
		if (adjustments.current.animated) video.play().catch(() => undefined);
		else video.pause();
	});
</script>

{#if current.current !== undefined}
	<div style="position: absolute; inset: 0; overflow: hidden; background: var(--bg)">
		{#if current.current.kind === 'video'}
			<video bind:this={video} src={current.current.url} muted loop playsinline autoplay style={mediaStyle}></video>
		{:else}
			<img src={current.current.url} alt="" style={mediaStyle} />
		{/if}
		<div style="position: absolute; inset: 0" style:background="rgba(0, 0, 0, {dim.current})"></div>
	</div>
{/if}
