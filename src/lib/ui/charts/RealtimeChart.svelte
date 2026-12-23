<script lang="ts">
	import { Series, ValueNoise } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import { whileElementVisible } from '@lotexiu/atlas/ui/while-visible';
	import LineChart from './LineChart.svelte';

	const SAMPLE_INTERVAL = 120;
	const SAMPLES_KEPT = 90;

	let { running }: { running: boolean } = $props();

	const series = new Series(SAMPLES_KEPT);
	const noise = new ValueNoise(11);
	const values = fromReactive(series.values);
	const summary = fromReactive(series.summary);
	let step = 0;

	function sampleWhileVisible(element: Element) {
		if (!running) return;
		return whileElementVisible(element, () => {
			const handle = window.setInterval(() => {
				step += 1;
				series.push(40 + noise.fractal(step * 0.08, 0.5, { octaves: 3 }) * 50);
			}, SAMPLE_INTERVAL);
			return () => window.clearInterval(handle);
		});
	}
</script>

<div class="grid" {@attach sampleWhileVisible}>
	<LineChart values={values.current} height={260} minimum={0} maximum={100} unit="%" threshold={85} />
	<div class="row small">
		<span class="badge">mín {summary.current.minimum.toFixed(1)}</span>
		<span class="badge">média {summary.current.mean.toFixed(1)}</span>
		<span class="badge">máx {summary.current.maximum.toFixed(1)}</span>
		<span class="badge" data-tone="success">p95 {summary.current.p95.toFixed(1)}</span>
	</div>
</div>
