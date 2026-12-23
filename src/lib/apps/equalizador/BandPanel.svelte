<script lang="ts">
	import { computed, Select, Slider } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import { regionOf, TYPE_GUIDE } from '@lotexiu/atlas/apps/equalizador/guide-texts';
	import { BAND_KIND_KEYS, BAND_KINDS, hasSlope, usesControl } from '@lotexiu/atlas/apps/equalizador/kinds';
	import { LIMITS } from '@lotexiu/atlas/apps/equalizador/limits';
	import {
		addBand,
		equalizerBands,
		equalizerSelected,
		formatFrequency,
		frequencyOfPitch,
		removeBand,
		resetBand,
		selectBand,
		selectedFrequency,
		selectedGain,
		selectedKey,
		selectedPitch,
		selectedQuality,
		selectedSlope,
		selectedType,
		selectedWidth,
		updateBand
	} from '@lotexiu/atlas/apps/equalizador/state';
	import Icon from '$lib/ui/Icon.svelte';
	import SelectView from '$lib/ui/Select.svelte';
	import SliderView from '$lib/ui/Slider.svelte';
	import { linearSteps, semitoneSteps } from '@lotexiu/atlas/apps/equalizador/steps';
	import NumberField from './NumberField.svelte';

	const bands = fromReactive(equalizerBands);
	const selected = fromReactive(equalizerSelected);
	const chooser = new Select<unknown, string>({
		items: computed(() =>
			equalizerBands().map((band, index) => ({
				value: String(index),
				label: `Banda ${index + 1} · ${formatFrequency(band.frequency)}`
			}))
		),
		value: selectedKey
	});
	const type = new Select<unknown, string>({
		items: BAND_KIND_KEYS.map((value) => ({ value, label: BAND_KINDS[value].label })),
		value: selectedType
	});
	const slope = new Select<unknown, string>({
		items: [1, 2, 3, 4].map((value) => ({ value: String(value), label: `Slope x${value}` })),
		value: selectedSlope
	});
	const frequency = new Slider({
		min: 0,
		max: 1,
		step: 0.005,
		value: selectedPitch,
		format: (ratio) => formatFrequency(frequencyOfPitch(ratio))
	});
	const gain = new Slider({
		min: LIMITS.gain.minimum,
		max: LIMITS.gain.maximum,
		step: 0.5,
		value: selectedGain,
		format: (value) => `${value} dB`
	});
	const width = new Slider({
		min: LIMITS.width.minimum,
		max: LIMITS.width.maximum,
		step: 0.1,
		value: selectedWidth,
		format: (value) => `${value} oit.`
	});
	const quality = new Slider({
		min: LIMITS.sliderQuality.minimum,
		max: LIMITS.sliderQuality.maximum,
		step: 0.1,
		value: selectedQuality,
		format: (value) => value.toFixed(2)
	});

	const band = $derived(bands.current[selected.current]);
	const region = $derived(regionOf(band.frequency));
	const guide = $derived(TYPE_GUIDE[band.type]);
</script>

<div class="card">
	<div class="row equalizer-line">
		<button
			type="button"
			class="btn"
			data-icon
			aria-label="Banda anterior"
			onclick={() => selectBand(selected.current - 1)}><Icon name="ChevronLeft" size={16} /></button
		>
		<div class="grow"><SelectView control={chooser} label="Banda" /></div>
		<button
			type="button"
			class="btn"
			data-icon
			aria-label="Próxima banda"
			onclick={() => selectBand(selected.current + 1)}
			><Icon name="ChevronRight" size={16} /></button
		>
	</div>
	<div
		class="row equalizer-line"
		title="{guide.label}. {guide.does} Lembra: {guide.reminds} Bom para: {guide.goodFor}"
	>
		<div class="grow"><SelectView control={type} label="Tipo de filtro" /></div>
		<div
			class="equalizer-short"
			data-off={hasSlope(band.type) ? undefined : ''}
			inert={!hasSlope(band.type)}
		>
			<SelectView control={slope} label="Slope" />
		</div>
	</div>
	<div
		class="row equalizer-line"
		data-typed
		data-off={usesControl(band.type, 'frequency') ? undefined : ''}
		inert={!usesControl(band.type, 'frequency')}
	>
		<span class="small equalizer-label">Freq.</span>
		<div class="grow"><SliderView control={frequency} label="Frequência" /></div>
		<NumberField
			label="Frequência em Hz"
			options={{ value: selectedFrequency, min: LIMITS.storedFrequency.minimum, max: LIMITS.storedFrequency.maximum, stepper: semitoneSteps }}
		/>
	</div>
	<div
		class="row equalizer-line"
		data-typed
		data-off={usesControl(band.type, 'gain') ? undefined : ''}
		inert={!usesControl(band.type, 'gain')}
	>
		<span class="small equalizer-label">Ganho</span>
		<div class="grow"><SliderView control={gain} label="Ganho" /></div>
		<NumberField
			label="Ganho em dB"
			options={{ value: selectedGain, min: LIMITS.gain.minimum, max: LIMITS.gain.maximum, stepper: linearSteps(0.1, 1) }}
		/>
	</div>
	<div
		class="row equalizer-line"
		data-typed
		data-off={usesControl(band.type, 'quality') ? undefined : ''}
		inert={!usesControl(band.type, 'quality')}
	>
		<span class="small equalizer-label">Q</span>
		<div class="grow"><SliderView control={quality} label="Q" /></div>
		<NumberField
			label="Valor do Q"
			options={{ value: selectedQuality, min: LIMITS.quality.minimum, max: LIMITS.quality.maximum, stepper: linearSteps(0.01, 0.1) }}
		/>
	</div>
	<div
		class="row equalizer-line"
		data-typed
		data-off={usesControl(band.type, 'width') ? undefined : ''}
		inert={!usesControl(band.type, 'width')}
	>
		<span class="small equalizer-label">Width</span>
		<div class="grow"><SliderView control={width} label="Width em oitavas" /></div>
		<NumberField
			label="Width em oitavas"
			options={{ value: selectedWidth, min: LIMITS.width.minimum, max: LIMITS.width.maximum, stepper: linearSteps(0.1, 1) }}
		/>
	</div>
	<div class="row">
		<button
			type="button"
			class="btn"
			data-size="small"
			aria-pressed={band.solo}
			data-kind={band.solo ? 'primary' : undefined}
			onclick={() => updateBand(selected.current, { solo: !band.solo })}>Solo</button
		>
		<button
			type="button"
			class="btn"
			data-size="small"
			aria-pressed={band.mute}
			data-kind={band.mute ? 'primary' : undefined}
			onclick={() => updateBand(selected.current, { mute: !band.mute })}>Mute</button
		>
		<button
			type="button"
			class="btn"
			data-size="small"
			data-icon
			aria-label="Resetar a banda"
			title="Resetar a banda"
			onclick={() => resetBand(selected.current)}><Icon name="RotateCcw" size={14} /></button
		>
		<button
			type="button"
			class="btn"
			data-size="small"
			data-icon
			aria-label="Remover a banda"
			title="Remover a banda"
			onclick={() => removeBand(selected.current)}
			disabled={bands.current.length <= 1}><Icon name="Trash2" size={14} /></button
		>
		<button
			type="button"
			class="btn"
			data-size="small"
			onclick={() => addBand(1000, 0)}
			disabled={bands.current.length >= LIMITS.bands}><Icon name="Plus" size={14} /> Banda</button
		>
	</div>
	<div class="equalizer-about">
		<p class="muted small"><b>{region.name}</b> ({region.range}). {region.description}</p>
		<p class="muted small"><b>{guide.label}.</b> {guide.does}</p>
	</div>
</div>
