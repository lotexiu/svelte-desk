<script lang="ts">
	import { Slider } from '@lotexiu/typescript';
	import type { TWritable } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import { activeBands, headroomFor, peakOf } from '@lotexiu/atlas/apps/equalizador/filters';
	import { LIMITS } from '@lotexiu/atlas/apps/equalizador/limits';
	import { linearSteps } from '@lotexiu/atlas/apps/equalizador/steps';
	import { equalizerBands, equalizerPreamp } from '@lotexiu/atlas/apps/equalizador/state';
	import SliderView from '$lib/ui/Slider.svelte';
	import NumberField from './NumberField.svelte';

	let { volume, report }: { volume: TWritable<number>; report: (message: string) => void } =
		$props();

	const bands = fromReactive(equalizerBands);
	const preamp = fromReactive(equalizerPreamp);
	const preampSlider = new Slider({
		min: LIMITS.preamp.minimum,
		max: LIMITS.preamp.maximum,
		step: 0.5,
		value: equalizerPreamp,
		format: (value) => `${value} dB`
	});
	const volumeSlider = new Slider({
		min: 0,
		max: 1,
		step: 0.01,
		value: volume,
		format: (value) => `${Math.round(value * 100)}%`
	});

	const peak = $derived(peakOf(activeBands(bands.current), preamp.current));

	function avoidClipping() {
		const next = headroomFor(activeBands(bands.current));
		equalizerPreamp.set(next);
		report(`Entrada ajustada para ${next} dB.`);
	}
</script>

<div class="card">
	<div class="row equalizer-line" data-typed title="Volume antes dos filtros">
		<span class="small equalizer-label">Entrada</span>
		<div class="grow"><SliderView control={preampSlider} label="Entrada" /></div>
		<NumberField
			label="Entrada em dB"
			options={{ value: equalizerPreamp, min: LIMITS.preamp.minimum, max: LIMITS.preamp.maximum, stepper: linearSteps(0.5, 1) }}
		/>
	</div>
	<div class="row equalizer-line">
		<span class="small equalizer-label">Volume</span>
		<div class="grow"><SliderView control={volumeSlider} label="Volume" /></div>
	</div>
	<div class="row">
		<button type="button" class="btn" data-size="small" onclick={avoidClipping}
			>Evitar estouro</button
		>
		<span class="badge" role="status" data-tone={peak > 0.05 ? 'danger' : 'success'}
			>{peak > 0.05
				? `pico +${peak.toFixed(1)} dB: estoura`
				: `pico ${Math.min(peak, 0).toFixed(1)} dB: ok`}</span
		>
	</div>
</div>
