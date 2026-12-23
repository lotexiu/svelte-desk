<script lang="ts">
	import { Select, Switch } from '@lotexiu/typescript';
	import type { TWritable } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import { SPECTRUM_RATES } from '@lotexiu/atlas/apps/equalizador/limits';
	import {
		equalizerComparison,
		equalizerEnabled,
		hearingComparison
	} from '@lotexiu/atlas/apps/equalizador/state';
	import Icon from '$lib/ui/Icon.svelte';
	import SelectView from '$lib/ui/Select.svelte';
	import SwitchView from '$lib/ui/Switch.svelte';
	import type { EqualizerSources } from './sources.svelte';

	type TProps = {
		sources: EqualizerSources;
		spectrumShown: TWritable<boolean>;
		spectrumRate: TWritable<string | undefined>;
		screen: HTMLElement | null;
		report: (message: string) => void;
		message: string;
	};

	let { sources, spectrumShown, spectrumRate, screen, report, message }: TProps = $props();

	const power = new Switch({ value: equalizerEnabled });
	const spectrum = new Switch({ value: spectrumShown });
	const monitor = new Switch({ value: sources.monitor });
	const rate = new Select<unknown, string>({
		items: SPECTRUM_RATES.map((value) => ({ value: String(value), label: `${value} fps` })),
		value: spectrumRate
	});
	const comparison = fromReactive(equalizerComparison);
	const hearing = fromReactive(hearingComparison);

	const choices = [
		{ key: 'demo', label: 'Demonstração', icon: 'Music', choose: sources.playDemo },
		{ key: 'file', label: 'Arquivo', icon: 'FileAudio', choose: sources.playFile },
		{ key: 'microphone', label: 'Microfone', icon: 'Mic', choose: sources.listen },
		{ key: 'tab', label: 'Outra aba', icon: 'MonitorSpeaker', choose: sources.captureTab }
	];

	function toggleScreen() {
		const change =
			document.fullscreenElement === null ? screen!.requestFullscreen() : document.exitFullscreen();
		change.catch(() => report('Tela cheia não disponível aqui.'));
	}
</script>

<div class="card">
	<div class="row equalizer-tools">
		{#each choices as choice (choice.key)}
			<button
				type="button"
				class="btn"
				data-size="small"
				data-kind={sources.source === choice.key ? 'primary' : undefined}
				onclick={() => void choice.choose()}
			>
				<Icon name={choice.icon} size={16} />
				{choice.label}
			</button>
		{/each}
		<button
			type="button"
			class="btn"
			data-size="small"
			onclick={sources.stop}
			disabled={sources.source === null}><Icon name="Square" size={16} /> Parar</button
		>
		<button type="button" class="btn" data-size="small" onclick={toggleScreen}
			><Icon name="Maximize" size={16} /> Tela cheia</button
		>
		{#if comparison.current !== undefined}
			<button
				type="button"
				class="btn"
				data-size="small"
				aria-pressed={hearing.current}
				data-kind={hearing.current ? 'primary' : undefined}
				onclick={() => hearingComparison.set(!hearing.current)}
			>
				<Icon name="AudioLines" size={16} />
				{hearing.current ? `Ouvindo: ${comparison.current.name}` : 'Ouvindo: o seu'}
			</button>
		{/if}
		<span class="small">EQ</span>
		<SwitchView control={power} label="Equalizador ligado" />
		<span class="small">Espectro</span>
		<SwitchView control={spectrum} label="Espectro ligado" />
		<div class="equalizer-short"><SelectView control={rate} label="Atualização do espectro" /></div>
		{#if sources.source === 'microphone'}
			<span class="small">Ouvir retorno</span>
			<SwitchView control={monitor} label="Ouvir retorno do microfone" />
			<div class="equalizer-wide">
				<SelectView control={sources.microphoneSelect} label="Microfone" />
			</div>
		{/if}
		{#if sources.canChooseOutput}
			<div class="equalizer-wide">
				<SelectView control={sources.outputSelect} label="Saída de áudio" />
			</div>
			<button
				type="button"
				class="btn"
				data-size="small"
				data-icon
				aria-label="Listar saídas de áudio"
				title="Listar saídas de áudio"
				onclick={() => void sources.revealOutputs()}><Icon name="RefreshCw" size={14} /></button
			>
		{/if}
		<p class="muted small equalizer-message" role="status" title={message}>{message}</p>
	</div>
</div>
