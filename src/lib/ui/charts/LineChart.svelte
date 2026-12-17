<script lang="ts">
	import { LinearScale, PathBuilder, ScaleUtils } from '@lotexiu/typescript';
	import type { TPoint } from '@lotexiu/typescript';

	const MARGIN = { top: 8, right: 8, bottom: 6, left: 44 };
	const TICK_COUNT = 4;

	let {
		values,
		height = 120,
		color = 'var(--accent)',
		minimum,
		maximum,
		unit = '',
		smooth = true,
		threshold,
		formatValue = (value: number) => String(Math.round(value * 10) / 10)
	}: {
		values: readonly number[];
		height?: number;
		color?: string;
		minimum?: number;
		maximum?: number;
		unit?: string;
		smooth?: boolean;
		threshold?: number;
		formatValue?: (value: number) => string;
	} = $props();

	let measuredWidth = $state(400);

	const width = $derived(Math.max(10, Math.floor(measuredWidth)));
	const finite = $derived(values.filter(Number.isFinite));
	const range = $derived(ScaleUtils.nice(minimum ?? Math.min(0, ...finite), maximum ?? Math.max(1, ...finite), TICK_COUNT));
	const horizontal = $derived(new LinearScale([0, Math.max(1, values.length - 1)], [MARGIN.left, width - MARGIN.right]));
	const vertical = $derived(new LinearScale([range[0], range[1]], [height - MARGIN.bottom, MARGIN.top], { clamp: true }));
	const points = $derived<TPoint[]>(values.map((value, index) => ({ x: horizontal.map(index), y: vertical.map(Number.isFinite(value) ? value : range[0]) })));
	const line = $derived(smooth ? PathBuilder.curve(points) : PathBuilder.polygon(points, false));
	const area = $derived(points.length > 1 ? `${line} L${points.at(-1)!.x} ${height - MARGIN.bottom} L${points[0].x} ${height - MARGIN.bottom} Z` : '');
</script>

<div bind:clientWidth={measuredWidth} style="width: 100%; min-width: 0; overflow: hidden">
	<svg {width} {height} role="img" style="display: block">
		{#each vertical.ticks(TICK_COUNT) as tick (tick)}
			<g>
				<line x1={MARGIN.left} x2={width - MARGIN.right} y1={vertical.map(tick)} y2={vertical.map(tick)} stroke="var(--outline)" stroke-dasharray="3 4" opacity="0.6" />
				<text x={MARGIN.left - 6} y={vertical.map(tick) + 4} text-anchor="end" font-size="10" fill="var(--muted)">{formatValue(tick)}{unit}</text>
			</g>
		{/each}
		{#if threshold !== undefined}
			<line x1={MARGIN.left} x2={width - MARGIN.right} y1={vertical.map(threshold)} y2={vertical.map(threshold)} stroke="var(--danger)" stroke-dasharray="6 4" />
		{/if}
		{#if area !== ''}
			<path d={area} fill={color} opacity="0.16" />
		{/if}
		<path d={line} fill="none" stroke={color} stroke-width="2" stroke-linejoin="round" />
	</svg>
</div>
