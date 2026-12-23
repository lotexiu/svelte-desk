<script lang="ts">
	import { fromReactive } from '@lotexiu/svelte';
	import { frameTime, framesPerSecond, longTaskMilliseconds, longTasks } from '@lotexiu/atlas/core/metrics';
	import { threads } from '@lotexiu/atlas/core/threads';
	import LineChart from '$lib/ui/charts/LineChart.svelte';
	import ThreadCard from './ThreadCard.svelte';

	const WORKER_KIND = 'worker';

	const formatMilliseconds = (value: number) =>
		Number.isNaN(value) ? '—' : `${value.toFixed(2)} ms`;

	const running = fromReactive(threads);
	const rate = fromReactive(framesPerSecond.latest);
	const frameSummary = fromReactive(frameTime.summary);
	const longCount = fromReactive(longTasks);
	const longSummary = fromReactive(longTaskMilliseconds.summary);
	const rateValues = fromReactive(framesPerSecond.values);

	const entries = $derived(Object.values(running.current));
	const cores = typeof navigator === 'undefined' ? undefined : navigator.hardwareConcurrency;
</script>

<div class="page">
	<div class="row small">
		<span class="badge">núcleos lógicos: {cores ?? '—'}</span>
		<span class="badge"
			>threads de trabalho ativas: {entries.filter((entry) => entry.kind === WORKER_KIND)
				.length}</span
		>
		<span class="badge"
			>OffscreenCanvas: {typeof OffscreenCanvas === 'undefined'
				? 'indisponível'
				: 'disponível'}</span
		>
	</div>
	<div class="card">
		<div class="row">
			<h3 class="grow">Thread principal</h3>
			<span class="badge">interface, Svelte, DOM, eventos</span>
		</div>
		<div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(120px, 1fr))">
			<div class="stat">
				<span class="muted small">Quadros/s</span><strong
					>{rate.current === undefined ? '—' : Math.round(rate.current)}</strong
				>
			</div>
			<div class="stat">
				<span class="muted small">Quadro (p95)</span><strong
					>{formatMilliseconds(frameSummary.current.p95)}</strong
				>
			</div>
			<div class="stat">
				<span class="muted small">Tarefas longas</span><strong>{longCount.current}</strong><span
					class="muted small">pior {formatMilliseconds(longSummary.current.maximum)}</span
				>
			</div>
		</div>
		<LineChart
			values={rateValues.current}
			minimum={0}
			maximum={150}
			color="var(--success)"
			height={80}
		/>
	</div>
	{#if entries.length === 0}
		<p class="muted small">
			Nenhum fundo animado ou efeito ligado agora; só a thread principal trabalha.
		</p>
	{/if}
	{#each entries as entry (entry.id)}
		<ThreadCard info={entry} />
	{/each}
	<div class="card">
		<h3>Como as threads conversam</h3>
		<p class="small muted">
			A thread principal cria o <span class="mono">&lt;canvas&gt;</span>, entrega o controle dele ao
			Worker (<span class="mono">transferControlToOffscreen</span>, sem cópia) e depois só manda
			objetos pequenos por <span class="mono">postMessage</span>: posição do mouse, clique, cor do
			tema, novo tamanho. O Worker desenha sozinho e devolve a cada meio segundo o custo médio e os
			quadros por segundo. O programa a desenhar vai só pelo nome, porque o código dele já está
			dentro do arquivo do Worker.
		</p>
	</div>
</div>
