<script lang="ts">
	import { calculation, calculationPreview, calculationProblem, calculations, CALCULATOR_KEYS, handleCalculatorKey, pressCalculatorKey, typeCalculation } from '@lotexiu/atlas/apps/calculadora/state';
	import { fromReactive } from '@lotexiu/svelte';

	const text = fromReactive(calculation);
	const preview = fromReactive(calculationPreview);
	const problem = fromReactive(calculationProblem);
	const history = fromReactive(calculations);

	function focusOnMount(element: HTMLElement) {
		queueMicrotask(() => element.focus());
	}
</script>

<div class="calculator">
	<div class="calculator-history">
		{#each history.current as entry (entry.id)}
			<button type="button" title="Usar este resultado" onclick={() => typeCalculation(entry.plain)}><span class="muted small">{entry.expression}</span><strong>{entry.result}</strong></button>
		{:else}
			<p class="muted small">Digite ou use os botões. O resultado é exato, sem o erro do ponto flutuante.</p>
		{/each}
	</div>
	<div class="calculator-screen">
		<input data-window-keys class="field" aria-label="Conta" autocomplete="off" value={text.current} oninput={(event) => typeCalculation(event.currentTarget.value)} onkeydown={handleCalculatorKey} {@attach focusOnMount} />
		<span class="small" role="status" style:color={problem.current === undefined ? undefined : 'var(--danger)'}>{problem.current ?? preview.current}</span>
	</div>
	<div class="calculator-keys">
		{#each CALCULATOR_KEYS as [key, tone, label] (key)}
			<button type="button" class="btn" data-tone={tone} data-kind={key === '=' ? 'primary' : undefined} aria-label={label} onclick={() => pressCalculatorKey(key)}>{key}</button>
		{/each}
	</div>
</div>
