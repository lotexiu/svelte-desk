<script lang="ts">
	import { PathBuilder } from '@lotexiu/typescript';
	import type { TSlice } from '@lotexiu/atlas/ui/charts/datasets';
	import { SERIES_COLORS } from '@lotexiu/atlas/ui/charts/palette';
	import ChartLegend from './ChartLegend.svelte';
	import { createIntro } from './intro.svelte';

	const SIZE = 300;
	const RADIUS = 120;
	const HOLE_RATIO = 0.58;
	const FULL_TURN = 360;
	const GAP_DEGREES = 1.5;

	let { slices, donut, animated }: { slices: readonly TSlice[]; donut: boolean; animated: boolean } = $props();

	let selected = $state<number | undefined>(undefined);
	const progress = createIntro(() => `${slices.length}-${donut}`, () => animated);

	const total = $derived(slices.reduce((sum, slice) => sum + slice.value, 0));
	const center = { x: SIZE / 2, y: SIZE / 2 };
	const sweeps = $derived(slices.map((slice) => (slice.value / total) * FULL_TURN * progress.current));
	const arcs = $derived(
		slices.map((slice, index) => {
			const start = sweeps.slice(0, index).reduce((sum, sweep) => sum + sweep, 0);
			return { slice, index, start, end: start + Math.max(0, sweeps[index] - GAP_DEGREES) };
		})
	);
	const focus = $derived(selected === undefined ? undefined : slices[selected]);

	function pathOf(index: number, start: number, end: number) {
		const middle = PathBuilder.polar(center, selected === index ? 10 : 0, (start + end) / 2);
		const origin = { x: center.x + (middle.x - center.x), y: center.y + (middle.y - center.y) };
		return donut ? PathBuilder.arc(origin, (RADIUS * (1 + HOLE_RATIO)) / 2, start, end) : PathBuilder.slice(origin, RADIUS, start, end);
	}

	const toggleSelection = (index: number) => (selected = selected === index ? undefined : index);
</script>

<div class="row" style="gap: 24px; justify-content: center">
	<svg width={SIZE} height={SIZE} role="img" aria-label="Gráfico de pizza">
		{#each arcs as arc (arc.slice.name)}
			{#if donut}
				<path d={pathOf(arc.index, arc.start, arc.end)} fill="none" stroke={SERIES_COLORS[arc.index % SERIES_COLORS.length]} stroke-width={RADIUS * (1 - HOLE_RATIO)} opacity={selected === undefined || selected === arc.index ? 1 : 0.4} style="cursor: pointer; transition: opacity 120ms" role="button" tabindex="0" aria-label={arc.slice.name} onclick={() => toggleSelection(arc.index)} onkeydown={(event) => event.key === 'Enter' && toggleSelection(arc.index)} />
			{:else}
				<path d={pathOf(arc.index, arc.start, arc.end)} fill={SERIES_COLORS[arc.index % SERIES_COLORS.length]} stroke="var(--surface)" stroke-width="2" opacity={selected === undefined || selected === arc.index ? 1 : 0.4} style="cursor: pointer; transition: opacity 120ms" role="button" tabindex="0" aria-label={arc.slice.name} onclick={() => toggleSelection(arc.index)} onkeydown={(event) => event.key === 'Enter' && toggleSelection(arc.index)} />
			{/if}
		{/each}
		{#if donut}
			<g text-anchor="middle">
				<text x={center.x} y={center.y - 2} font-size="26" font-weight="700" fill="var(--text)">{focus === undefined ? total : focus.value}</text>
				<text x={center.x} y={center.y + 18} font-size="11" fill="var(--muted)">{focus === undefined ? 'total' : focus.name}</text>
			</g>
		{/if}
	</svg>
	<div class="grid" style="gap: 6px">
		<ChartLegend names={slices.map((slice) => slice.name)} />
		<span class="small muted">{focus === undefined ? 'Clique numa fatia para destacar.' : `${focus.name}: ${Math.round((focus.value / total) * 100)}% do total`}</span>
	</div>
</div>
