<script lang="ts">
	import { backdropOf, followParallax } from '@lotexiu/atlas/themes/backdrops';
	import { deskTheme } from '@lotexiu/atlas/themes/engine';
	import type { TStyleInfo } from '@lotexiu/atlas/themes/types';
	import { fromReactive } from '@lotexiu/svelte';
	import CanvasLayer from './CanvasLayer.svelte';

	const info = fromReactive(deskTheme.components);
	const mode = fromReactive(deskTheme.mode);
	const backdrop = $derived(backdropOf((info.current as TStyleInfo).backdrop, mode.current));
	let markupHost: HTMLElement | null = $state(null);

	$effect(() => {
		if (markupHost === null || backdrop?.kind !== 'markup' || backdrop.parallax !== true) return;
		return followParallax(markupHost);
	});
</script>

{#if backdrop?.kind === 'canvas'}
	{#if backdrop.wrapperClass}
		<div class={backdrop.wrapperClass}>
			<CanvasLayer program={backdrop.program} layer="background" className="canvas-fill" interactive={backdrop.interactive} opacity={backdrop.opacity} />
		</div>
	{:else}
		<CanvasLayer program={backdrop.program} layer="background" className="canvas-fill" interactive={backdrop.interactive} opacity={backdrop.opacity} />
	{/if}
{:else if backdrop?.kind === 'markup'}
	<div bind:this={markupHost} style="display: contents">{@html backdrop.markup}</div>
{/if}
