<script lang="ts">
	import { signal, Tabs } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import { EqualizerEngine } from '@lotexiu/atlas/apps/equalizador/engine';
	import { activeBands } from '@lotexiu/atlas/apps/equalizador/filters';
	import { DEFAULT_VOLUME, SPECTRUM_RATES } from '@lotexiu/atlas/apps/equalizador/limits';
	import {
		applyBands,
		equalizerBands,
		equalizerComparison,
		equalizerEnabled,
		equalizerPreamp,
		hearingComparison
	} from '@lotexiu/atlas/apps/equalizador/state';
	import TabsView from '$lib/ui/Tabs.svelte';
	import BandBar from './BandBar.svelte';
	import BandPanel from './BandPanel.svelte';
	import ComparePanel from './ComparePanel.svelte';
	import GeneralPanel from './GeneralPanel.svelte';
	import Guide from './Guide.svelte';
	import ResponseGraph from './ResponseGraph.svelte';
	import SourceBar from './SourceBar.svelte';
	import { EqualizerSources } from './sources.svelte';
	import Spectrum from './Spectrum.svelte';

	const engine = new EqualizerEngine();
	const volumeValue = signal(DEFAULT_VOLUME);
	const spectrumShown = signal(true);
	const spectrumRate = signal<string | undefined>(String(SPECTRUM_RATES[0]));
	const sections = new Tabs<unknown, string>({
		items: [
			{ value: 'studio', label: 'Estúdio' },
			{ value: 'guide', label: 'Guia e receitas' }
		]
	});

	let screen: HTMLDivElement | null = $state(null);
	let message = $state('Escolha uma fonte de som.');

	const report = (text: string) => (message = text);
	const sources = new EqualizerSources(engine, report);
	const bands = fromReactive(equalizerBands);
	const preamp = fromReactive(equalizerPreamp);
	const enabled = fromReactive(equalizerEnabled);
	const comparison = fromReactive(equalizerComparison);
	const hearing = fromReactive(hearingComparison);
	const volume = fromReactive(volumeValue);
	const showSpectrum = fromReactive(spectrumShown);
	const rate = fromReactive(spectrumRate);
	const monitor = fromReactive(sources.monitor);

	$effect(() => {
		engine.open();
		return () => engine.dispose();
	});

	$effect(() => {
		const heard =
			hearing.current && comparison.current !== undefined
				? comparison.current
				: { bands: bands.current, preamp: preamp.current };
		engine.apply({
			bands: enabled.current ? activeBands(heard.bands) : [],
			preamp: enabled.current ? heard.preamp : 0,
			volume: volume.current
		});
	});

	$effect(() => {
		sources.applyMonitor(monitor.current);
	});
</script>

<div bind:this={screen} class="equalizer">
	<TabsView control={sections} label="Seções do equalizador">
		{#snippet children(section)}
			{#if section === 'guide'}
				<div class="equalizer-guide">
					<Guide
						onApply={(recipe) => {
							applyBands(recipe.bands);
							report(`Receita aplicada: ${recipe.name}.`);
							sections.choose('studio');
						}}
					/>
				</div>
			{:else}
				<div class="equalizer-studio">
					<SourceBar {sources} {spectrumShown} {spectrumRate} {screen} {report} {message} />
					<div class="equalizer-main">
						<div class="equalizer-graphs">
							{#if showSpectrum.current}
								<div class="card equalizer-graph">
									<p class="equalizer-legend">
										<span style="color: var(--accent)">━ processado</span>
										<span class="muted">━ original</span>
										<span class="muted">espectro do que está tocando</span>
									</p>
									<div class="equalizer-plot">
										<Spectrum
											{engine}
											playing={sources.source !== null}
											framesPerSecond={Number(rate.current)}
										/>
									</div>
								</div>
							{/if}
							<div class="card equalizer-graph equalizer-curve">
								<p class="equalizer-legend">
									<span style="color: var(--success)">━ original</span>
									<span style="color: var(--accent)">━ com todas as bandas</span>
									<span class="muted">┅ só a selecionada</span>
								</p>
								<ResponseGraph />
								<ComparePanel {report} />
							</div>
						</div>
						<div class="equalizer-side">
							<BandPanel />
							<GeneralPanel volume={volumeValue} {report} />
						</div>
					</div>
					<BandBar {report} />
				</div>
			{/if}
		{/snippet}
	</TabsView>
</div>
