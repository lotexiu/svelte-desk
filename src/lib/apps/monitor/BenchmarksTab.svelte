<script lang="ts">
	import { signal, Switch } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import { BENCHMARKS, measureOperationsPerSecond } from '@lotexiu/atlas/apps/monitor/benchmarks';
	import type { TBenchmarkMessage } from '@lotexiu/atlas/apps/monitor/benchmarks.worker';
	import { reportRender } from '@lotexiu/atlas/core/threads';
	import Icon from '$lib/ui/Icon.svelte';
	import SwitchView from '$lib/ui/Switch.svelte';
	import { createBenchmarksWorker } from '@lotexiu/atlas/apps/monitor/create-benchmarks-worker';

	const MILLION = 1e6;
	const THOUSAND = 1e3;

	const formatRate = (value: number) =>
		value >= MILLION
			? `${(value / MILLION).toFixed(1)} M`
			: value >= THOUSAND
				? `${(value / THOUSAND).toFixed(0)} k`
				: value.toFixed(0);

	const results = signal<Readonly<Record<string, number>>>({});
	const workerSwitch = new Switch({ value: true });
	const useWorker = fromReactive(workerSwitch.value);
	const measured = fromReactive(results);
	let running = $state(false);

	const fastest = $derived(Math.max(1, ...Object.values(measured.current)));

	async function runInMainThread() {
		for (const benchmark of BENCHMARKS) {
			await new Promise((resolve) => setTimeout(resolve, 0));
			results.set({ ...results(), [benchmark.id]: measureOperationsPerSecond(benchmark) });
		}
		running = false;
	}

	function runInWorker() {
		const worker = createBenchmarksWorker();
		reportRender.start('benchmarks', 'benchmarks.worker.ts', 'worker');
		worker.onmessage = (event: MessageEvent<TBenchmarkMessage>) => {
			if (event.data.kind === 'result') {
				results.set({ ...results(), [event.data.id]: event.data.rate });
				return;
			}
			worker.terminate();
			reportRender.stop('benchmarks');
			running = false;
		};
		worker.postMessage('run');
	}

	function run() {
		running = true;
		if (useWorker.current && typeof Worker !== 'undefined') runInWorker();
		else void runInMainThread();
	}

	const barWidth = (value: number | undefined) =>
		value === undefined ? 0 : Math.max(2, (Math.log10(value) / Math.log10(fastest)) * 100);
</script>

<div class="page">
	<div class="row">
		<p class="muted grow small">
			Cada operação roda por ~100 ms; o número é quantas vezes por segundo ela cabe. Medido neste
			navegador, agora. Num Worker a interface continua fluida durante a medição; na thread
			principal o fps cai a cada operação (e os números ficam menores, pois competem com a
			interface).
		</p>
		<div class="row small">
			<SwitchView control={workerSwitch} label="Executar num Worker" /> Worker
		</div>
		<button class="btn" data-kind="primary" disabled={running} onclick={run}
			><Icon name="Play" size={14} /> {running ? 'Medindo…' : 'Executar'}</button
		>
	</div>
	<div class="card">
		{#each BENCHMARKS as benchmark (benchmark.id)}
			{@const value = measured.current[benchmark.id]}
			<div class="row" style="gap: 8px">
				<span class="mono small" style="width: 130px">{benchmark.library}</span>
				<span class="small grow">{benchmark.label}</span>
				<div style="width: 120px; height: 8px; background: var(--outline); border-radius: 999px">
					<div
						style="width: {barWidth(
							value
						)}%; height: 100%; background: var(--accent); border-radius: 999px"
					></div>
				</div>
				<span class="mono small" style="width: 70px; text-align: right"
					>{value === undefined ? '—' : `${formatRate(value)}/s`}</span
				>
			</div>
		{/each}
	</div>
</div>
