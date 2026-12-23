<script lang="ts">
	import { AnalogBandUtils, Select } from '@lotexiu/typescript';
	import { FileUtils } from '@lotexiu/dom';
	import { fromReactive } from '@lotexiu/svelte';
	import { activeBands } from '@lotexiu/atlas/apps/equalizador/filters';
	import {
		readEasyEffects,
		writeEasyEffects,
		writeEqualizerApo
	} from '@lotexiu/atlas/apps/equalizador/formats';
	import { regionOf, TYPE_GUIDE } from '@lotexiu/atlas/apps/equalizador/guide-texts';
	import { hasGain } from '@lotexiu/atlas/apps/equalizador/kinds';
	import { LIMITS } from '@lotexiu/atlas/apps/equalizador/limits';
	import { PRESETS } from '@lotexiu/atlas/apps/equalizador/presets';
	import {
		applySetting,
		bandCount,
		currentSetting,
		distributeBands,
		equalizerBands,
		equalizerProfile,
		equalizerSelected,
		equalizerUndo,
		flattenGains,
		formatFrequency,
		removeBand,
		selectBand,
		selectedPreset,
		undoSetting
	} from '@lotexiu/atlas/apps/equalizador/state';
	import type { TBand } from '@lotexiu/atlas/apps/equalizador/types';
	import Icon from '$lib/ui/Icon.svelte';
	import SelectView from '$lib/ui/Select.svelte';
	import NumberField from './NumberField.svelte';

	const FILE_NAMES = { output: 'headset', input: 'microfone' } as const;

	const summaryOf = (band: TBand) =>
		hasGain(band.type)
			? `${band.gain > 0 ? '+' : ''}${band.gain} dB`
			: TYPE_GUIDE[band.type].label;

	let { report }: { report: (message: string) => void } = $props();

	const bands = fromReactive(equalizerBands);
	const selected = fromReactive(equalizerSelected);
	const previous = fromReactive(equalizerUndo);
	const preset = new Select<unknown, string>({
		items: Object.entries(PRESETS).map(([value, { label }]) => ({ value, label })),
		value: selectedPreset
	});
	let strip: HTMLDivElement | null = $state(null);

	const active = $derived(activeBands(bands.current));

	async function load() {
		const file = await FileUtils.choose({ accept: '.json,application/json' });
		if (file === undefined) return;
		try {
			const loaded = readEasyEffects(await file.text());
			applySetting(loaded);
			const warning =
				loaded.otherMode === 0
					? ''
					: ` Há ${loaded.otherMode} banda(s) em outro modo; aqui elas são tratadas como RLC (BT).`;
			report(`Preset ${file.name} carregado.${warning}`);
		} catch {
			report(
				'Não consegui ler esse arquivo. Use um preset .json do Easy Effects que tenha equalizador.'
			);
		}
	}

	function savePreset() {
		const profile = equalizerProfile();
		const name = `${FILE_NAMES[profile]}.json`;
		FileUtils.download(name, writeEasyEffects(currentSetting(), profile), 'application/json');
		report(
			`${name} baixado. Importe nos presets de ${profile === 'input' ? 'entrada' : 'saída'} do Easy Effects.`
		);
	}

	function savePresetBiquad() {
		const profile = equalizerProfile();
		const name = `${FILE_NAMES[profile]}-biquad.json`;
		FileUtils.download(
			name,
			writeEasyEffects(currentSetting(), profile, 'biquad'),
			'application/json'
		);
		report(
			`${name} baixado no modo APO (DR) do Easy Effects, só com filtros biquad. Importe nos presets de ${profile === 'input' ? 'entrada' : 'saída'}.`
		);
	}

	function convertToBiquad() {
		const { bands: converted, approximated } = AnalogBandUtils.toBiquad(bands.current);
		applySetting({ bands: converted, preamp: currentSetting().preamp });
		const warning =
			approximated === 0
				? ' A curva continua a mesma.'
				: ` ${approximated} banda(s) não têm equivalente exato em biquad (Bandpass, ou bordas além de 22 kHz) e ficaram aproximadas.`;
		report(`Convertido para filtros biquad: ${converted.length} banda(s).${warning}`);
	}

	function saveApo() {
		const name = `${FILE_NAMES[equalizerProfile()]}-apo.txt`;
		const { text, filters, skipped } = writeEqualizerApo(currentSetting());
		FileUtils.download(name, text);
		const skippedWarning =
			skipped === 0
				? ''
				: ` Ficaram de fora ${skipped} banda(s) de um tipo que não é convertido para APO; para elas use o .json.`;
		const limitWarning =
			filters > LIMITS.bands ? ' Passou de 32 filtros, o limite do equalizador.' : '';
		report(
			`${name} baixado. No Easy Effects, abra o Equalizador e use “Import APO”.${skippedWarning}${limitWarning}`
		);
	}

	function copy() {
		navigator.clipboard.writeText(writeEasyEffects(currentSetting(), equalizerProfile())).then(
			() => report('Preset copiado.'),
			() => report('O navegador não deixou copiar. Use o botão “.json”.')
		);
	}

	function removeFromStrip(event: KeyboardEvent) {
		if (event.key !== 'Delete' && event.key !== 'Backspace') return;
		event.preventDefault();
		event.stopPropagation();
		removeBand(equalizerSelected());
		requestAnimationFrame(() =>
			requestAnimationFrame(() =>
				strip
					?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
					?.focus({ preventScroll: true })
			)
		);
	}
</script>

<div class="card equalizer-dock">
	<div class="row equalizer-tools">
		<span class="small">Bandas</span>
		<NumberField
			label="Quantidade de bandas"
			options={{ value: bandCount, min: 1, max: LIMITS.bands, step: 1 }}
		/>
		<button
			type="button"
			class="btn"
			data-size="small"
			title="Redistribui as frequências de 20 Hz a 20 kHz"
			onclick={distributeBands}>Distribuir</button
		>
		<button type="button" class="btn" data-size="small" onclick={flattenGains}>Zerar ganhos</button>
		<div class="equalizer-wide">
			<SelectView control={preset} label="Preset" placeholder="Personalizado" opensUpward />
		</div>
		{#if previous.current !== undefined}
			<button type="button" class="btn" data-size="small" onclick={undoSetting}
				><Icon name="Undo2" size={14} /> Desfazer preset</button
			>
		{/if}
		<button type="button" class="btn" data-size="small" onclick={() => void load()}
			><Icon name="Upload" size={14} /> Carregar</button
		>
		<button
			type="button"
			class="btn"
			data-size="small"
			title="Baixar preset para o Easy Effects"
			onclick={savePreset}><Icon name="Download" size={14} /> .json</button
		>
		<button
			type="button"
			class="btn"
			data-size="small"
			title="Reescreve as bandas só com filtros biquad (Bell, shelves, pass, notch); Ladder-pass vira dois shelves e a curva continua a mesma"
			onclick={convertToBiquad}><Icon name="Shuffle" size={14} /> Converter</button
		>
		<button
			type="button"
			class="btn"
			data-size="small"
			title="Baixar o preset no modo APO (DR) do Easy Effects, só com filtros biquad"
			onclick={savePresetBiquad}><Icon name="Download" size={14} /> Biquad</button
		>
		<button
			type="button"
			class="btn"
			data-size="small"
			title="Baixar no formato do Equalizer APO"
			onclick={saveApo}><Icon name="Download" size={14} /> APO</button
		>
		<button type="button" class="btn" data-size="small" title="Copiar o preset" onclick={copy}
			><Icon name="Copy" size={14} /> Copiar</button
		>
	</div>
	<div
		bind:this={strip}
		class="equalizer-strip"
		role="toolbar"
		tabindex="-1"
		aria-label="Bandas"
		onkeydown={removeFromStrip}
	>
		{#each bands.current as band, index (index)}
			<button
				type="button"
				class="btn equalizer-chip"
				data-kind={index === selected.current ? 'primary' : undefined}
				data-inactive={active.includes(band) ? undefined : ''}
				aria-pressed={index === selected.current}
				title="Banda {index + 1} · {formatFrequency(band.frequency)} · {regionOf(band.frequency)
					.name}"
				onclick={() => selectBand(index)}
			>
				<b>{index + 1}</b>
				<span>{formatFrequency(band.frequency)}</span>
				<span>{summaryOf(band)}</span>
			</button>
		{/each}
	</div>
</div>
