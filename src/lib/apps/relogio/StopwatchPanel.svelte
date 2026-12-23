<script lang="ts">
	import { whileElementVisible } from '@lotexiu/atlas/ui/while-visible';
	import { signal, StopWatch, ticker } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';

	const REFRESH_MILLISECONDS = 33;
	const SECONDS_PER_MINUTE = 60;
	const MILLISECONDS = 1000;

	function formatDuration(milliseconds: number): string {
		if (!Number.isFinite(milliseconds)) return '—';
		const minutes = Math.floor(milliseconds / MILLISECONDS / SECONDS_PER_MINUTE);
		const seconds = (milliseconds / MILLISECONDS) % SECONDS_PER_MINUTE;
		return `${String(minutes).padStart(2, '0')}:${seconds.toFixed(2).padStart(5, '0')}`;
	}

	const stopwatch = new StopWatch();
	const state = signal<'idle' | 'running' | 'paused'>('idle');
	const refresh = ticker(REFRESH_MILLISECONDS);
	const status = fromReactive(state);
	const laps = fromReactive(stopwatch.laps);
	const average = fromReactive(stopwatch.average);
	const tick = fromReactive(refresh.count);

	const current = $derived.by(() => {
		void tick.current;
		return status.current === 'idle' ? 0 : stopwatch.current();
	});
	const total = $derived(laps.current.reduce((sum, lap) => sum + lap, 0) + current);
	const averageText = $derived(Number.isNaN(average.current) ? '—' : formatDuration(average.current));
	const bestText = $derived(laps.current.length === 0 ? '—' : formatDuration(Math.min(...laps.current)));
	const reversedLaps = $derived([...laps.current].reverse());

	const refreshWhileVisible = (element: Element) =>
		whileElementVisible(element, () => {
			refresh.start();
			return refresh.stop;
		});

	function start() {
		stopwatch.start();
		state.set('running');
	}

	function pause() {
		stopwatch.pause();
		state.set('paused');
	}

	function resume() {
		stopwatch.resume();
		state.set('running');
	}

	function reset() {
		stopwatch.start();
		stopwatch.pause();
		state.set('idle');
	}
</script>

<div class="card" {@attach refreshWhileVisible}>
	<h3>Cronômetro</h3>
	<strong class="mono" style="font-size: 34px">{formatDuration(total)}</strong>
	<span class="small muted">volta atual {formatDuration(current)}</span>
	<div class="row">
		{#if status.current === 'idle'}
			<button class="btn" data-kind="primary" onclick={start}><Icon name="Play" size={14} /> Iniciar</button>
		{/if}
		{#if status.current === 'running'}
			<button class="btn" onclick={pause}><Icon name="Pause" size={14} /> Pausar</button>
		{/if}
		{#if status.current === 'paused'}
			<button class="btn" data-kind="primary" onclick={resume}><Icon name="Play" size={14} /> Continuar</button>
		{/if}
		<button class="btn" disabled={status.current !== 'running'} onclick={() => stopwatch.lap()}><Icon name="Flag" size={14} /> Volta</button>
		<button class="btn" disabled={status.current === 'idle'} onclick={reset}><Icon name="RotateCcw" size={14} /> Zerar</button>
	</div>
	<div class="row small">
		<span class="badge">média {averageText}</span>
		<span class="badge" data-tone="success">melhor {bestText}</span>
	</div>
	<ol class="small" style="margin: 0; padding-left: 20px; max-height: 110px; overflow: auto">
		{#each reversedLaps as lap, position (position)}
			<li class="mono">{formatDuration(lap)}</li>
		{/each}
	</ol>
</div>
