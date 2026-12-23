<script lang="ts">
	import { LinearScale, PathBuilder, ScaleUtils } from '@lotexiu/typescript';
	import type { TSlice } from '@lotexiu/atlas/ui/charts/datasets';
	import { SERIES_COLORS } from '@lotexiu/atlas/ui/charts/palette';
	import { createIntro } from './intro.svelte';
	import Tooltip from './Tooltip.svelte';

	const MARGIN = { top: 12, right: 14, bottom: 28, left: 40 };
	const TICK_COUNT = 5;
	const BAR_RATIO = 0.62;

	let { slices, horizontal, animated, height = 300 }: { slices: readonly TSlice[]; horizontal: boolean; animated: boolean; height?: number } = $props();

	let measuredWidth = $state(400);
	let hovered = $state<number | undefined>(undefined);
	const progress = createIntro(() => `${slices.length}-${horizontal}`, () => animated);

	const width = $derived(Math.max(10, Math.floor(measuredWidth)));
	const high = $derived(ScaleUtils.nice(0, Math.max(1, ...slices.map((slice) => slice.value)), TICK_COUNT)[1]);
	const valueScale = $derived(new LinearScale([0, high], horizontal ? [MARGIN.left + 36, width - MARGIN.right] : [height - MARGIN.bottom, MARGIN.top]));
	const categoryLength = $derived((horizontal ? height - MARGIN.top - MARGIN.bottom : width - MARGIN.left - MARGIN.right) / slices.length);

	function barOf(slice: TSlice, index: number) {
		const start = (horizontal ? MARGIN.top : MARGIN.left) + categoryLength * (index + (1 - BAR_RATIO) / 2);
		const thickness = categoryLength * BAR_RATIO;
		const length = horizontal ? (valueScale.map(slice.value) - valueScale.map(0)) * progress.current : (valueScale.map(0) - valueScale.map(slice.value)) * progress.current;
		const path = horizontal ? PathBuilder.roundedRect(valueScale.map(0), start, Math.max(0, length), thickness, 6) : PathBuilder.roundedRect(start, valueScale.map(0) - length, thickness, Math.max(0, length), 6);
		return { start, thickness, path };
	}
</script>

<div bind:clientWidth={measuredWidth} style="position: relative; width: 100%; min-width: 0">
	<svg {width} {height} role="img" aria-label="Gráfico de barras" style="display: block">
		{#each valueScale.ticks(TICK_COUNT) as tick (tick)}
			{#if horizontal}
				<g><line x1={valueScale.map(tick)} x2={valueScale.map(tick)} y1={MARGIN.top} y2={height - MARGIN.bottom} stroke="var(--outline)" stroke-dasharray="3 4" opacity="0.6" /><text x={valueScale.map(tick)} y={height - 10} text-anchor="middle" font-size="10" fill="var(--muted)">{tick}</text></g>
			{:else}
				<g><line x1={MARGIN.left} x2={width - MARGIN.right} y1={valueScale.map(tick)} y2={valueScale.map(tick)} stroke="var(--outline)" stroke-dasharray="3 4" opacity="0.6" /><text x={MARGIN.left - 6} y={valueScale.map(tick) + 4} text-anchor="end" font-size="10" fill="var(--muted)">{tick}</text></g>
			{/if}
		{/each}
		{#each slices as slice, index (slice.name)}
			{@const bar = barOf(slice, index)}
			<g role="presentation" onpointerenter={() => (hovered = index)} onpointerleave={() => (hovered = undefined)}>
				<path d={bar.path} fill={SERIES_COLORS[index % SERIES_COLORS.length]} opacity={hovered === undefined || hovered === index ? 1 : 0.45} style="transition: opacity 120ms" />
				{#if horizontal}
					<text x={MARGIN.left + 30} y={bar.start + bar.thickness / 2 + 4} text-anchor="end" font-size="11" fill="var(--text)">{slice.name}</text>
				{:else}
					<text x={bar.start + bar.thickness / 2} y={height - 10} text-anchor="middle" font-size="11" fill="var(--text)">{slice.name}</text>
				{/if}
			</g>
		{/each}
	</svg>
	{#if hovered !== undefined && !horizontal}
		<Tooltip x={MARGIN.left + categoryLength * (hovered + 0.5)} y={valueScale.map(slices[hovered].value)}><strong>{slices[hovered].name}</strong>: {slices[hovered].value}</Tooltip>
	{/if}
</div>
