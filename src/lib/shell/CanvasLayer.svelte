<script lang="ts">
	import { mountCanvasLayer } from '@lotexiu/atlas/render/canvas-layer';
	import { untrack } from 'svelte';

	let {
		program,
		layer,
		className = 'canvas-layer',
		interactive = false,
		opacity
	}: { program: string; layer: 'background' | 'effect'; className?: string; interactive?: boolean; opacity?: number } = $props();

	let container: HTMLDivElement | null = $state(null);

	$effect(() => {
		const element = container;
		const options = { program, layer, interactive };
		return element === null ? undefined : untrack(() => mountCanvasLayer(element, options));
	});
</script>

<div bind:this={container} class={className} style:opacity></div>
