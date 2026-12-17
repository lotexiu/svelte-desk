<script lang="ts">
	import PageHeader from '$lib/ui/PageHeader.svelte';
	import AnalogClock from './AnalogClock.svelte';
	import StopwatchPanel from './StopwatchPanel.svelte';

	const CODE = 'const cronometro = new StopWatch()\ncronometro.start()\ncronometro.lap()\ncronometro.pause()\ncronometro.average()';
</script>

<div class="page">
	<PageHeader title="Relógio e cronômetro" summary="Os ponteiros usam PathBuilder.polar e o quadro de animação da lib; o cronômetro é o StopWatch, com pausa, voltas, média e melhor volta." />
	<div class="grid" style="grid-template-columns: auto minmax(0, 1fr); align-items: start">
		<div class="card" style="justify-items: center"><AnalogClock /></div>
		<StopwatchPanel />
	</div>
	<pre class="code">{CODE}</pre>
</div>
