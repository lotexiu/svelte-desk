<script lang="ts">
	import { fromReactive } from '@lotexiu/svelte';
	import {
		backgroundCost,
		domNodes,
		effectCost,
		longTaskMilliseconds,
		longTasks
	} from '@lotexiu/atlas/core/metrics';
	import { liveBlurLimit } from '@lotexiu/atlas/core/quality';
	import { threads } from '@lotexiu/atlas/core/threads';
	import { EFFECT_CHOICE_BY_ID, mouseEffect } from '@lotexiu/atlas/effects/registry';
	import { deskTheme, styleInfos } from '@lotexiu/atlas/themes/engine';
	import LineChart from '$lib/ui/charts/LineChart.svelte';

	const BACKGROUND_BUDGET = 4;
	const THREAD_LABELS: Readonly<Record<string, string>> = {
		worker: 'thread separada (Worker)',
		main: 'thread principal'
	};

	const style = fromReactive(deskTheme.style);
	const mode = fromReactive(deskTheme.mode);
	const tokens = fromReactive(deskTheme.tokens);
	const adjustments = fromReactive(deskTheme.activeAdjustments);
	const effectId = fromReactive(mouseEffect);
	const backgroundValues = fromReactive(backgroundCost.values);
	const backgroundSummary = fromReactive(backgroundCost.summary);
	const effectValues = fromReactive(effectCost.values);
	const effectSummary = fromReactive(effectCost.summary);
	const running = fromReactive(threads);
	const liveLimit = fromReactive(liveBlurLimit);
	const nodes = fromReactive(domNodes.values);
	const longCount = fromReactive(longTasks);
	const longSummary = fromReactive(longTaskMilliseconds.summary);

	const info = $derived(styleInfos.find((entry) => entry.id === style.current.name));

	const threadLabel = (layer: string) => THREAD_LABELS[running.current[layer]?.kind] ?? 'desligado';
	const format = (value: number) => (Number.isNaN(value) ? '—' : `${value.toFixed(2)} ms`);
</script>

<div class="page">
	<div class="card">
		<h3>Em uso agora</h3>
		<div class="row small">
			<span class="badge">estilo: {info?.label ?? style.current.name}</span>
			<span class="badge">modo: {mode.current}</span>
			<span class="badge"
				>efeito: {EFFECT_CHOICE_BY_ID.get(effectId.current)?.label ?? 'nenhum'}</span
			>
			<span class="badge">{Object.keys(tokens.current).length} variáveis CSS</span>
			<span class="badge">fundo desenhado em: {threadLabel('background')}</span>
			<span class="badge">efeito desenhado em: {threadLabel('effect')}</span>
			<span class="badge"
				>janelas com desfoque ao vivo: {liveLimit.current} (ajusta sozinho conforme o fps)</span
			>
			<span class="badge">animações: {adjustments.current.animated ? 'ligadas' : 'desligadas'}</span
			>
		</div>
	</div>
	<div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(130px, 1fr))">
		<div class="card stat">
			<span class="muted small">Fundo (p95)</span><strong
				>{format(backgroundSummary.current.p95)}</strong
			>
		</div>
		<div class="card stat">
			<span class="muted small">Efeito do mouse (p95)</span><strong
				>{format(effectSummary.current.p95)}</strong
			>
		</div>
		<div class="card stat">
			<span class="muted small">Elementos no DOM</span><strong>{nodes.current.at(-1) ?? '—'}</strong
			>
		</div>
		<div class="card stat">
			<span class="muted small">Tarefas longas</span><strong>{longCount.current}</strong><span
				class="muted small">pior {format(longSummary.current.maximum)}</span
			>
		</div>
	</div>
	<div class="card">
		<h3>Custo de desenhar o fundo animado (ms por quadro, medido onde ele roda)</h3>
		<LineChart
			values={backgroundValues.current}
			minimum={0}
			maximum={Math.max(BACKGROUND_BUDGET, backgroundSummary.current.maximum || 0)}
			unit=" ms"
			threshold={BACKGROUND_BUDGET}
			smooth={false}
		/>
	</div>
	<div class="card">
		<h3>Custo do efeito do mouse (ms por quadro, medido onde ele roda)</h3>
		{#if effectValues.current.length === 0}
			<p class="muted small">
				Nenhum efeito ligado. Ative um no botão de brilhos da barra de tarefas.
			</p>
		{:else}
			<LineChart
				values={effectValues.current}
				minimum={0}
				maximum={Math.max(BACKGROUND_BUDGET, effectSummary.current.maximum || 0)}
				unit=" ms"
				threshold={BACKGROUND_BUDGET}
				smooth={false}
				color="var(--success)"
			/>
		{/if}
	</div>
	<div class="card">
		<h3>Elementos no DOM</h3>
		<LineChart
			values={nodes.current}
			formatValue={(value) => String(Math.round(value))}
			color="var(--warning)"
		/>
	</div>
	<p class="small muted">
		Fundo e efeito são desenhados num Worker, com OffscreenCanvas: o custo mostrado acontece em
		outra thread e não trava a interface. Sem suporte do navegador, o desenho volta para a thread
		principal e o selo acima avisa.
	</p>
</div>
