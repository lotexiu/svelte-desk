<script lang="ts">
	import type { PanZoom } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import { MAP_HEIGHT, MAP_WIDTH } from '@lotexiu/atlas/apps/visualizador/terrain';

	const MINIMAP_WIDTH = 180;
	const MINIMAP_SCALE = MINIMAP_WIDTH / MAP_WIDTH;

	let { view, source }: { view: PanZoom; source: HTMLCanvasElement | null } = $props();

	let canvas: HTMLCanvasElement | null = $state(null);
	const current = $derived(fromReactive(view.value));
	const viewport = $derived(fromReactive(view.viewportSize));

	$effect(() => {
		if (canvas === null || source === null) return;
		canvas.getContext('2d')!.drawImage(source, 0, 0, canvas.width, canvas.height);
	});

	const visible = $derived(
		viewport.current === undefined
			? undefined
			: {
					left: (-current.current.x / current.current.scale) * MINIMAP_SCALE,
					top: (-current.current.y / current.current.scale) * MINIMAP_SCALE,
					width: (viewport.current.width / current.current.scale) * MINIMAP_SCALE,
					height: (viewport.current.height / current.current.scale) * MINIMAP_SCALE
				}
	);

	function centerOn(event: PointerEvent) {
		if (viewport.current === undefined || event.buttons === 0) return;
		const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect();
		const contentX = (event.clientX - bounds.left) / MINIMAP_SCALE;
		const contentY = (event.clientY - bounds.top) / MINIMAP_SCALE;
		view.set({ x: viewport.current.width / 2 - contentX * current.current.scale, y: viewport.current.height / 2 - contentY * current.current.scale, scale: current.current.scale });
	}
</script>

<div
	role="img"
	aria-label="Minimapa"
	style="position: absolute; right: 12px; bottom: 12px; width: {MINIMAP_WIDTH}px; height: {MAP_HEIGHT * MINIMAP_SCALE}px; border: var(--border-width) solid var(--outline); border-radius: var(--radius); overflow: hidden; background: var(--surface); touch-action: none; cursor: crosshair"
	onpointerdown={(event) => {
		event.currentTarget.setPointerCapture(event.pointerId);
		centerOn(event);
	}}
	onpointermove={centerOn}
>
	<canvas bind:this={canvas} width={MINIMAP_WIDTH} height={MAP_HEIGHT * MINIMAP_SCALE} style="display: block"></canvas>
	{#if visible !== undefined}
		<div style="position: absolute; left: {visible.left}px; top: {visible.top}px; width: {visible.width}px; height: {visible.height}px; border: 2px solid var(--accent); background: var(--accent-soft); box-sizing: border-box"></div>
	{/if}
</div>
