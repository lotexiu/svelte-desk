<script lang="ts">
	import { fromReactive } from '@lotexiu/svelte';
	import { threadCostOf } from '@lotexiu/atlas/core/threads';
	import type { TThreadInfo } from '@lotexiu/atlas/core/threads';
	import LineChart from '$lib/ui/charts/LineChart.svelte';

	const COST_BUDGET = 4;
	const WORKER_KIND = 'worker';

	let { info }: { info: TThreadInfo } = $props();

	const formatMilliseconds = (value: number) =>
		Number.isNaN(value) ? '—' : `${value.toFixed(2)} ms`;

	const series = $derived(threadCostOf(info.id));
	const costs = $derived(fromReactive(series.values));
	const summary = $derived(fromReactive(series.summary));
</script>

<div class="card">
	<div class="row">
		<h3 class="grow">{info.label}</h3>
		<span class="badge" data-tone={info.kind === WORKER_KIND ? 'success' : 'warning'}
			>{info.kind === WORKER_KIND ? 'Worker (thread própria)' : 'thread principal'}</span
		>
	</div>
	<p class="muted small">{info.role}. Programa: <span class="mono">{info.program}</span></p>
	<div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(110px, 1fr))">
		<div class="stat">
			<span class="muted small">Quadros/s</span><strong
				>{info.framesPerSecond === 0 ? '—' : Math.round(info.framesPerSecond)}</strong
			>
		</div>
		<div class="stat">
			<span class="muted small">Custo médio</span><strong
				>{formatMilliseconds(info.averageMilliseconds)}</strong
			>
		</div>
		<div class="stat">
			<span class="muted small">Custo (p95)</span><strong
				>{formatMilliseconds(summary.current.p95)}</strong
			>
		</div>
		<div class="stat">
			<span class="muted small">Mensagens enviadas</span><strong>{info.messagesSent}</strong>
		</div>
	</div>
	{#if costs.current.length > 0}
		<LineChart
			values={costs.current}
			minimum={0}
			maximum={Math.max(COST_BUDGET, summary.current.maximum || 0)}
			unit=" ms"
			threshold={COST_BUDGET}
			smooth={false}
			height={80}
		/>
	{/if}
</div>
