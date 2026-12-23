<script lang="ts">
	import { PathBuilder } from '@lotexiu/typescript';
	import type { TPoint } from '@lotexiu/typescript';
	import { RADAR_AXIS_NAMES } from '@lotexiu/atlas/ui/charts/datasets';
	import type { TSeriesData } from '@lotexiu/atlas/ui/charts/datasets';
	import { SERIES_COLORS } from '@lotexiu/atlas/ui/charts/palette';
	import ChartLegend from './ChartLegend.svelte';
	import { createIntro } from './intro.svelte';

	const SIZE = 340;
	const RADIUS = 110;
	const RING_COUNT = 4;
	const FULL_TURN = 360;

	let { series, animated }: { series: readonly TSeriesData[]; animated: boolean } = $props();

	const progress = createIntro(() => series.length, () => animated);
	const center = { x: SIZE / 2, y: SIZE / 2 };
	const axisCount = RADAR_AXIS_NAMES.length;

	const angleOf = (index: number) => (FULL_TURN / axisCount) * index;
	const ring = (fraction: number) => PathBuilder.polygon(RADAR_AXIS_NAMES.map((_name, index) => PathBuilder.polar(center, RADIUS * fraction, angleOf(index))));
	const pointsOf = (values: readonly number[]): TPoint[] => values.map((value, index) => PathBuilder.polar(center, ((RADIUS * value) / 100) * progress.current, angleOf(index)));
</script>

<div class="grid" style="justify-items: center; gap: 8px">
	<ChartLegend names={series.map((entry) => entry.name)} />
	<svg width={SIZE} height={SIZE} role="img" aria-label="Gráfico de radar">
		{#each Array.from({ length: RING_COUNT }, (_unused, index) => index) as index (index)}
			<path d={ring((index + 1) / RING_COUNT)} fill="none" stroke="var(--outline)" opacity="0.7" />
		{/each}
		{#each RADAR_AXIS_NAMES as name, index (name)}
			{@const edge = PathBuilder.polar(center, RADIUS, angleOf(index))}
			{@const label = PathBuilder.polar(center, RADIUS + 24, angleOf(index))}
			<g>
				<line x1={center.x} y1={center.y} x2={edge.x} y2={edge.y} stroke="var(--outline)" opacity="0.7" />
				<text x={label.x} y={label.y + 4} text-anchor="middle" font-size="11" fill="var(--text)">{name}</text>
			</g>
		{/each}
		{#each series as entry, seriesIndex (entry.name)}
			{@const points = pointsOf(entry.values)}
			{@const color = SERIES_COLORS[seriesIndex % SERIES_COLORS.length]}
			<g>
				<path d={PathBuilder.polygon(points)} fill={color} opacity="0.22" />
				<path d={PathBuilder.polygon(points)} fill="none" stroke={color} stroke-width="2.5" stroke-linejoin="round" />
				{#each points as point, index (index)}
					<circle cx={point.x} cy={point.y} r="3.5" fill={color} />
				{/each}
			</g>
		{/each}
	</svg>
</div>
