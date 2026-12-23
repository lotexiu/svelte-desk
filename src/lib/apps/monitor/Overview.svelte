<script lang="ts">
	import { Select } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import { METRICS_REFRESH_CHOICES } from '@lotexiu/atlas/core/declarations';
	import { desk } from '@lotexiu/atlas/core/desk';
	import {
		frameTime,
		framesPerSecond,
		heapMegabytes,
		longFrames,
		memorySupported,
		metricsRefresh,
		totalFrames
	} from '@lotexiu/atlas/core/metrics';
	import LineChart from '$lib/ui/charts/LineChart.svelte';
	import SelectView from '$lib/ui/Select.svelte';

	const FRAME_BUDGET = 16.7;

	const times = fromReactive(frameTime.values);
	const rates = fromReactive(framesPerSecond.values);
	const heap = fromReactive(heapMegabytes.values);
	const summary = fromReactive(frameTime.summary);
	const rate = fromReactive(framesPerSecond.latest);
	const longCount = fromReactive(longFrames);
	const total = fromReactive(totalFrames);
	const supported = fromReactive(memorySupported);
	const windows = fromReactive(desk.windows);
	const refreshControl = new Select<unknown, string>({
		items: METRICS_REFRESH_CHOICES.map((choice) => ({ value: choice.value, label: choice.label })),
		value: metricsRefresh
	});
</script>

<div class="page">
	<div class="row" style="justify-content: flex-end">
		<span class="small muted">Gráficos atualizam a cada</span>
		<div style="width: 220px">
			<SelectView control={refreshControl} label="Taxa de atualização dos gráficos" />
		</div>
	</div>
	<div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(120px, 1fr))">
		<div class="card stat">
			<span class="muted small">Quadros/s</span><strong
				>{rate.current === undefined ? '—' : Math.round(rate.current)}</strong
			>
		</div>
		<div class="card stat">
			<span class="muted small">Tempo do quadro (p95)</span><strong
				>{Number.isNaN(summary.current.p95) ? '—' : `${summary.current.p95.toFixed(1)} ms`}</strong
			>
		</div>
		<div class="card stat">
			<span class="muted small">Quadros longos</span><strong
				>{longCount.current} <span class="muted small">/ {total.current}</span></strong
			>
		</div>
		<div class="card stat">
			<span class="muted small">Janelas</span><strong>{windows.current.length}</strong>
		</div>
	</div>
	<div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(340px, 1fr))">
	<div class="card">
		<h3>Tempo de cada quadro (ms) — meta {FRAME_BUDGET} ms</h3>
		<LineChart
			values={times.current}
			minimum={0}
			maximum={50}
			unit=" ms"
			threshold={FRAME_BUDGET}
			smooth={false}
			color="var(--warning)"
		/>
	</div>
	<div class="card">
		<h3>Quadros por segundo</h3>
		<LineChart values={rates.current} minimum={0} maximum={70} color="var(--success)" />
	</div>
	<div class="card">
		<h3>Memória do JavaScript (MB)</h3>
		{#if supported.current}
			<LineChart values={heap.current} unit=" MB" />
		{:else}
			<p class="muted small">
				Este navegador não expõe <span class="mono">performance.memory</span> (só o Chromium expõe).
			</p>
		{/if}
	</div>
	</div>
</div>
