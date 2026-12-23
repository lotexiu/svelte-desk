<script lang="ts">
	import { LinearScale, PathBuilder, ScaleUtils } from '@lotexiu/typescript';
	import type { TPoint } from '@lotexiu/typescript';
	import type { TSeriesData } from '@lotexiu/atlas/ui/charts/datasets';
	import { MONTH_LABELS, SERIES_COLORS } from '@lotexiu/atlas/ui/charts/palette';
	import ChartLegend from './ChartLegend.svelte';
	import { createIntro } from './intro.svelte';
	import Tooltip from './Tooltip.svelte';

	const MARGIN = { top: 12, right: 14, bottom: 26, left: 40 };
	const TICK_COUNT = 5;

	let { series, mode, smooth, animated, height = 300 }: { series: readonly TSeriesData[]; mode: 'line' | 'area' | 'stacked'; smooth: boolean; animated: boolean; height?: number } = $props();

	let measuredWidth = $state(400);
	let hidden = $state<ReadonlySet<string>>(new Set());
	let hoverIndex = $state<number | undefined>(undefined);
	const progress = createIntro(() => `${mode}-${series.length}`, () => animated);

	const width = $derived(Math.max(10, Math.floor(measuredWidth)));
	const stacked = $derived(mode === 'stacked');
	const layers = $derived.by(() => {
		const baselines = MONTH_LABELS.map(() => 0);
		return series
			.filter((entry) => !hidden.has(entry.name))
			.map((entry) => {
				const lower = [...baselines];
				const upper = entry.values.map((value, index) => lower[index] + value);
				if (stacked) upper.forEach((value, index) => (baselines[index] = value));
				return { entry, lower: stacked ? lower : entry.values.map(() => 0), upper: stacked ? upper : [...entry.values] };
			});
	});
	const maximum = $derived(Math.max(1, ...layers.flatMap((layer) => layer.upper)));
	const range = $derived(ScaleUtils.nice(0, maximum, TICK_COUNT));
	const horizontal = $derived(new LinearScale([0, MONTH_LABELS.length - 1], [MARGIN.left, width - MARGIN.right]));
	const vertical = $derived(new LinearScale([range[0], range[1]], [height - MARGIN.bottom, MARGIN.top]));
	const base = $derived(height - MARGIN.bottom);

	const animate = (value: number) => base - (base - vertical.map(value)) * progress.current;
	const pointsOf = (values: readonly number[]): TPoint[] => values.map((value, index) => ({ x: horizontal.map(index), y: animate(value) }));
	const colorOf = (name: string) => SERIES_COLORS[series.findIndex((entry) => entry.name === name) % SERIES_COLORS.length];

	function trackPointer(event: PointerEvent) {
		const bounds = (event.currentTarget as SVGSVGElement).getBoundingClientRect();
		hoverIndex = Math.max(0, Math.min(MONTH_LABELS.length - 1, Math.round(horizontal.invert(event.clientX - bounds.left))));
	}

	function toggle(name: string) {
		const next = new Set(hidden);
		if (next.has(name)) next.delete(name);
		else next.add(name);
		hidden = next;
	}
</script>

<div class="grid" style="gap: 8px">
	<ChartLegend names={series.map((entry) => entry.name)} {hidden} ontoggle={toggle} />
	<div bind:clientWidth={measuredWidth} style="position: relative; width: 100%; min-width: 0">
		<svg {width} {height} role="img" aria-label="Gráfico de séries mensais" style="display: block; touch-action: none" onpointermove={trackPointer} onpointerleave={() => (hoverIndex = undefined)}>
			{#each vertical.ticks(TICK_COUNT) as tick (tick)}
				<g>
					<line x1={MARGIN.left} x2={width - MARGIN.right} y1={vertical.map(tick)} y2={vertical.map(tick)} stroke="var(--outline)" stroke-dasharray="3 4" opacity="0.6" />
					<text x={MARGIN.left - 6} y={vertical.map(tick) + 4} text-anchor="end" font-size="10" fill="var(--muted)">{tick}</text>
				</g>
			{/each}
			{#each MONTH_LABELS as label, index (label)}
				<text x={horizontal.map(index)} y={height - 8} text-anchor="middle" font-size="10" fill="var(--muted)">{label}</text>
			{/each}
			{#each layers as layer (layer.entry.name)}
				{@const upperPoints = pointsOf(layer.upper)}
				{@const line = smooth ? PathBuilder.curve(upperPoints) : PathBuilder.polygon(upperPoints, false)}
				{@const lowerPoints = pointsOf(layer.lower).reverse()}
				{@const closing = mode === 'line' ? '' : `L${lowerPoints.map((point) => `${point.x} ${point.y}`).join('L')}Z`}
				<g>
					{#if mode !== 'line'}
						<path d={line + closing} fill={colorOf(layer.entry.name)} opacity={stacked ? 0.7 : 0.18} />
					{/if}
					<path d={line} fill="none" stroke={colorOf(layer.entry.name)} stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
				</g>
			{/each}
			{#if hoverIndex !== undefined}
				<g>
					<line x1={horizontal.map(hoverIndex)} x2={horizontal.map(hoverIndex)} y1={MARGIN.top} y2={base} stroke="var(--muted)" stroke-dasharray="4 4" />
					{#each layers as layer (layer.entry.name)}
						<circle cx={horizontal.map(hoverIndex)} cy={animate(layer.upper[hoverIndex])} r="5" fill="var(--surface)" stroke={colorOf(layer.entry.name)} stroke-width="2.5" />
					{/each}
				</g>
			{/if}
		</svg>
		{#if hoverIndex !== undefined}
			<Tooltip x={horizontal.map(hoverIndex)} y={MARGIN.top + 40}>
				<strong>{MONTH_LABELS[hoverIndex]}</strong>
				{#each layers as layer (layer.entry.name)}
					<div><span style="color: {colorOf(layer.entry.name)}">●</span> {layer.entry.name}: {layer.entry.values[hoverIndex]}</div>
				{/each}
			</Tooltip>
		{/if}
	</div>
</div>
