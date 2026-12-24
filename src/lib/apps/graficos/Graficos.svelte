<script lang="ts">
	import { RadioGroup, Slider, Switch } from '@lotexiu/typescript';
	import { activityGrid, categoryTotals, monthlySeries, radarSeries, scatterPoints } from '@lotexiu/atlas/ui/charts/datasets';
	import { fromReactive } from '@lotexiu/svelte';
	import BarChart from '$lib/ui/charts/BarChart.svelte';
	import GaugeChart from '$lib/ui/charts/GaugeChart.svelte';
	import HeatmapChart from '$lib/ui/charts/HeatmapChart.svelte';
	import PieChart from '$lib/ui/charts/PieChart.svelte';
	import RadarChart from '$lib/ui/charts/RadarChart.svelte';
	import RealtimeChart from '$lib/ui/charts/RealtimeChart.svelte';
	import ScatterChart from '$lib/ui/charts/ScatterChart.svelte';
	import SeriesChart from '$lib/ui/charts/SeriesChart.svelte';
	import Icon from '$lib/ui/Icon.svelte';
	import RadioGroupView from '$lib/ui/RadioGroup.svelte';
	import SliderView from '$lib/ui/Slider.svelte';
	import SwitchView from '$lib/ui/Switch.svelte';
	import { CHARTS } from '@lotexiu/atlas/apps/graficos/catalog';

	const GAUGE_LABELS: Readonly<Record<string, { offset: number; label: string }>> = { cpu: { offset: 11, label: 'Processador' }, memory: { offset: 47, label: 'Memória' }, disk: { offset: 83, label: 'Disco' } };

	let chartId = $state(CHARTS[0].id);
	let running = $state(true);
	const seed = new Slider({ min: 1, max: 40, step: 1, value: 7 });
	const animated = new Switch({ value: true });
	const seedValue = fromReactive(seed.value);
	const animatedValue = fromReactive(animated.value);

	const entry = $derived(CHARTS.find((chart) => chart.id === chartId) ?? CHARTS[0]);
	const variants = $derived(new RadioGroup<string, string>({ items: Object.keys(entry.variants), label: (key) => entry.variants[key], value: Object.keys(entry.variants)[0] }));
	const variantValue = $derived(fromReactive(variants.value));
	const variant = $derived(variantValue.current ?? Object.keys(entry.variants)[0]);
	const gauge = $derived(GAUGE_LABELS[variant] ?? GAUGE_LABELS['cpu']);
</script>

<div style="display: grid; grid-template-columns: 190px minmax(0, 1fr); height: 100%">
	<nav class="grid" style="align-content: start; padding: var(--gap); gap: 4px; border-right: var(--border-width) solid var(--outline); overflow: auto" aria-label="Tipos de gráfico">
		{#each CHARTS as chart (chart.id)}
			<button type="button" class="btn" data-kind={chart.id === entry.id ? 'primary' : undefined} style="justify-content: flex-start" onclick={() => (chartId = chart.id)}>
				<Icon name={chart.icon} size={16} />
				{chart.title}
			</button>
		{/each}
	</nav>
	<div class="page" style="overflow: auto; min-width: 0">
		<div>
			<h1>{entry.title}</h1>
			<p class="muted small">{entry.summary}</p>
		</div>
		<div class="row">
			{#if Object.keys(entry.variants).length > 1}
				{#key entry.id}
					<RadioGroupView control={variants} label="Variação" />
				{/key}
			{/if}
			<label class="row small"><SwitchView control={animated} label="Animar" /> animar</label>
			{#if entry.id === 'tempo-real'}
				<button class="btn" data-size="small" onclick={() => (running = !running)}>{running ? 'pausar' : 'continuar'}</button>
			{:else}
				<div class="row" style="width: 240px; flex-wrap: nowrap"><span class="small muted">dados</span><SliderView control={seed} label="Semente dos dados" /></div>
			{/if}
		</div>
		<div class="card">
			{#key entry.id}
				{#if entry.id === 'linha'}
					<SeriesChart series={monthlySeries(seedValue.current)} mode={variant as 'line' | 'area' | 'stacked'} smooth animated={animatedValue.current} />
				{:else if entry.id === 'barras'}
					<BarChart slices={categoryTotals(seedValue.current)} horizontal={variant === 'horizontal'} animated={animatedValue.current} />
				{:else if entry.id === 'pizza'}
					<PieChart slices={categoryTotals(seedValue.current)} donut={variant === 'donut'} animated={animatedValue.current} />
				{:else if entry.id === 'medidor'}
					<GaugeChart value={(seedValue.current * 37 + gauge.offset) % 100} label={gauge.label} />
				{:else if entry.id === 'radar'}
					<RadarChart series={radarSeries(seedValue.current)} animated={animatedValue.current} />
				{:else if entry.id === 'dispersao'}
					<ScatterChart points={scatterPoints(seedValue.current)} animated={animatedValue.current} />
				{:else if entry.id === 'calor'}
					<HeatmapChart grid={activityGrid(seedValue.current)} animated={animatedValue.current} />
				{:else}
					<RealtimeChart {running} />
				{/if}
			{/key}
		</div>
		<div class="row small">{#each entry.libraries as library (library)}<span class="badge">{library}</span>{/each}</div>
		<pre class="code">{entry.code}</pre>
	</div>
</div>
