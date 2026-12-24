<script lang="ts">
	import { CanvasUtils } from '@lotexiu/dom';
	import type { TCanvasMount } from '@lotexiu/dom';
	import { reportRender } from '@lotexiu/atlas/core/threads';
	import { PROGRAMS } from '@lotexiu/atlas/render/programs/registry';
	import { deskTheme } from '@lotexiu/atlas/themes/engine';
	import { fromReactive } from '@lotexiu/svelte';
	import { untrack } from 'svelte';
	import { backdropPace } from '@lotexiu/atlas/render/backdrop-pace';
	import { createRenderWorker } from '@lotexiu/atlas/render/create-worker';

	let {
		program,
		layer,
		className = 'canvas-layer',
		interactive = false,
		opacity
	}: { program: string; layer: 'background' | 'effect'; className?: string; interactive?: boolean; opacity?: number } = $props();

	let container: HTMLDivElement | null = $state(null);
	let renderer: TCanvasMount | undefined;
	const adjustments = fromReactive(deskTheme.activeAdjustments);
	const mode = fromReactive(deskTheme.mode);
	const pace = fromReactive(backdropPace);

	$effect(() => {
		const element = container;
		const currentProgram = program;
		const currentLayer = layer;
		const isInteractive = interactive;
		if (element === null) return;
		const mount = CanvasUtils.mount({
			container: element,
			program: currentProgram,
			createWorker: createRenderWorker,
			fallback: PROGRAMS.get(currentProgram),
			interactive: isInteractive,
			animated: adjustments.current.animated !== false,
			settings: { mode: untrack(() => mode.current) },
			pace: currentLayer === 'background' ? untrack(() => pace.current) : undefined,
			onReport: (report) => reportRender.cost(currentLayer, report),
			onThread: (mode) => {
				element.dataset['render'] = mode;
				reportRender.start(currentLayer, currentProgram, mode);
			}
		});
		renderer = mount;
		return () => {
			mount.dispose();
			renderer = undefined;
			reportRender.stop(currentLayer);
		};
	});

	$effect(() => {
		renderer?.setAnimated(adjustments.current.animated !== false);
	});

	$effect(() => {
		const current = pace.current;
		if (layer === 'background') untrack(() => renderer?.setPace(current));
	});

	$effect(() => {
		const current = mode.current;
		untrack(() => renderer?.setSettings({ mode: current }));
	});
</script>

<div bind:this={container} class={className} style:opacity></div>
