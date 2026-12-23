<script lang="ts">
	import { LinearScale, ScaleUtils } from '@lotexiu/typescript';
	import type { TPoint2D } from '@lotexiu/atlas/ui/charts/datasets';
	import { createIntro } from './intro.svelte';
	import Tooltip from './Tooltip.svelte';

	const MARGIN = { top: 12, right: 14, bottom: 28, left: 40 };
	const TICK_COUNT = 5;

	let { points, animated, height = 300 }: { points: readonly TPoint2D[]; animated: boolean; height?: number } = $props();

	let measuredWidth = $state(400);
	let hovered = $state<number | undefined>(undefined);
	const progress = createIntro(() => points.length, () => animated);

	const width = $derived(Math.max(10, Math.floor(measuredWidth)));
	const horizontalRange = $derived(ScaleUtils.nice(Math.min(...points.map((point) => point.x)), Math.max(...points.map((point) => point.x)), TICK_COUNT));
	const verticalRange = $derived(ScaleUtils.nice(Math.min(...points.map((point) => point.y)), Math.max(...points.map((point) => point.y)), TICK_COUNT));
	const horizontal = $derived(new LinearScale([horizontalRange[0], horizontalRange[1]], [MARGIN.left, width - MARGIN.right]));
	const vertical = $derived(new LinearScale([verticalRange[0], verticalRange[1]], [height - MARGIN.bottom, MARGIN.top]));
</script>

<div bind:clientWidth={measuredWidth} style="position: relative; width: 100%; min-width: 0">
	<svg {width} {height} role="img" aria-label="Gráfico de dispersão" style="display: block">
		{#each vertical.ticks(TICK_COUNT) as tick (`y${tick}`)}
			<g><line x1={MARGIN.left} x2={width - MARGIN.right} y1={vertical.map(tick)} y2={vertical.map(tick)} stroke="var(--outline)" stroke-dasharray="3 4" opacity="0.6" /><text x={MARGIN.left - 6} y={vertical.map(tick) + 4} text-anchor="end" font-size="10" fill="var(--muted)">{tick}</text></g>
		{/each}
		{#each horizontal.ticks(TICK_COUNT) as tick (`x${tick}`)}
			<text x={horizontal.map(tick)} y={height - 8} text-anchor="middle" font-size="10" fill="var(--muted)">{tick}</text>
		{/each}
		{#each points as point, index (index)}
			<circle cx={horizontal.map(point.x)} cy={vertical.map(point.y)} r={point.size * progress.current * (hovered === index ? 1.4 : 1)} fill="var(--accent)" opacity={hovered === undefined || hovered === index ? 0.75 : 0.3} stroke="var(--surface)" role="presentation" onpointerenter={() => (hovered = index)} onpointerleave={() => (hovered = undefined)} />
		{/each}
	</svg>
	{#if hovered !== undefined}
		<Tooltip x={horizontal.map(points[hovered].x)} y={vertical.map(points[hovered].y) - 8}>x {points[hovered].x.toFixed(1)} · y {points[hovered].y.toFixed(1)}</Tooltip>
	{/if}
</div>
