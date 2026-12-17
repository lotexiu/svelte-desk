<script lang="ts">
	import { LinearScale, LogScale, PathBuilder } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import { activeBands, frequencyRange, responseOf } from '$atlas/apps/equalizador/filters';
	import { levelAt } from '$atlas/apps/equalizador/formats';
	import { bandColor, heatColors } from '$atlas/apps/equalizador/heat';
	import { hasGain, usesControl } from '$atlas/apps/equalizador/kinds';
	import { LIMITS } from '$atlas/apps/equalizador/limits';
	import {
		addBand,
		equalizerBands,
		equalizerChosenBand,
		equalizerComparison,
		equalizerEnabled,
		equalizerPreamp,
		equalizerSelected,
		formatFrequency,
		measurementCurve,
		originalShown,
		removeBand,
		selectedLineShown,
		targetCurve,
		updateBand
	} from '$atlas/apps/equalizador/state';
	import type { TBand } from '$atlas/apps/equalizador/types';

	const COMPACT_HEIGHT = 170;
	const MARGIN = { top: 10, right: 10, bottom: 18, left: 34 };
	const SAMPLES = 240;
	const GAIN_TICKS = [-24, -18, -12, -6, 0, 6, 12, 18, 24];
	const COMPACT_GAIN_TICKS = [-24, -12, 0, 12, 24];
	const LINE_REACH = 14;
	const FREQUENCIES = frequencyRange(SAMPLES);
	const QUALITY_WHEEL_STEP = 1.12;
	const QUALITY_OFFSET = 0.05;
	const MINIMUM_WHEEL_CEILING = 20;
	const heatIdentifier = `equalizer-heat-${Math.random().toString(36).slice(2)}`;

	const heightOf = (band: TBand) => (hasGain(band.type) ? band.gain : 0);

	let width = $state(720);
	let height = $state(230);
	let graph: SVGSVGElement | null = $state(null);
	let draggedIndex: number | null = null;
	let hover: { x: number; y: number; frequency: number } | null = $state(null);

	const bands = fromReactive(equalizerBands);
	const selected = fromReactive(equalizerSelected);
	const preamp = fromReactive(equalizerPreamp);
	const enabled = fromReactive(equalizerEnabled);
	const comparison = fromReactive(equalizerComparison);
	const measurement = fromReactive(measurementCurve);
	const target = fromReactive(targetCurve);
	const showOriginal = fromReactive(originalShown);
	const showSelected = fromReactive(selectedLineShown);

	const frequencyAxis = $derived(
		new LogScale(
			[LIMITS.frequency.minimum, LIMITS.frequency.maximum],
			[MARGIN.left, width - MARGIN.right]
		)
	);
	const gainAxis = $derived(
		new LinearScale(
			[LIMITS.gain.minimum, LIMITS.gain.maximum],
			[height - MARGIN.bottom, MARGIN.top],
			{ clamp: true }
		)
	);
	const measured = $derived(
		FREQUENCIES.map((frequency) => levelAt(measurement.current, frequency))
	);
	const original = $derived(measured.map((level) => level + preamp.current));
	const total = $derived(
		responseOf(activeBands(bands.current), FREQUENCIES).map(
			(value, index) => value + original[index]
		)
	);
	const single = $derived(
		responseOf([bands.current[selected.current]], FREQUENCIES).map(
			(value, index) => value + original[index]
		)
	);
	const compared = $derived(
		comparison.current === undefined
			? undefined
			: responseOf(activeBands(comparison.current.bands), FREQUENCIES).map(
					(value, index) => value + measured[index] + comparison.current!.preamp
				)
	);
	const wanted = $derived(
		target.current === undefined
			? undefined
			: FREQUENCIES.map((frequency) => levelAt(target.current, frequency) + preamp.current)
	);
	const activeList = $derived(activeBands(bands.current));
	const heat = $derived(heatColors(bands.current, FREQUENCIES));
	const gainTicks = $derived(height < COMPACT_HEIGHT ? COMPACT_GAIN_TICKS : GAIN_TICKS);

	const curve = (values: readonly number[]) =>
		PathBuilder.polygon(
			values.map((value, index) => ({
				x: frequencyAxis.map(FREQUENCIES[index]),
				y: gainAxis.map(value)
			})),
			false
		);

	const lineAt = (frequency: number) =>
		responseOf(activeBands(bands.current), [frequency])[0] +
		preamp.current +
		levelAt(measurement.current, frequency);

	function pointOf(event: { clientX: number; clientY: number }) {
		const bounds = graph!.getBoundingClientRect();
		const horizontal = ((event.clientX - bounds.left) / bounds.width) * width;
		const vertical = ((event.clientY - bounds.top) / bounds.height) * height;
		return {
			horizontal,
			vertical,
			frequency: frequencyAxis.invert(horizontal),
			gain: gainAxis.invert(vertical)
		};
	}

	function lineUnder(event: PointerEvent) {
		if (event.target instanceof SVGCircleElement || bands.current.length >= LIMITS.bands)
			return null;
		const { horizontal, vertical, frequency } = pointOf(event);
		return Math.abs(vertical - gainAxis.map(lineAt(frequency))) <= LINE_REACH
			? { x: horizontal, y: vertical, frequency }
			: null;
	}

	$effect(() => {
		if (graph === null) return;
		const surface = graph;
		const narrow = (event: WheelEvent) => {
			event.preventDefault();
			const index = equalizerSelected();
			const band = equalizerBands()[index];
			if (!usesControl(band.type, 'quality')) return;
			const stepped =
				(band.quality + QUALITY_OFFSET) *
					(event.deltaY < 0 ? QUALITY_WHEEL_STEP : 1 / QUALITY_WHEEL_STEP) -
				QUALITY_OFFSET;
			updateBand(index, {
				quality: Math.min(Math.max(stepped, 0), Math.max(MINIMUM_WHEEL_CEILING, band.quality))
			});
		};
		surface.addEventListener('wheel', narrow, { passive: false });
		return () => surface.removeEventListener('wheel', narrow);
	});

	function grab(event: PointerEvent, index: number) {
		(event.currentTarget as SVGCircleElement).setPointerCapture(event.pointerId);
		draggedIndex = index;
		equalizerChosenBand.set(index);
	}

	function drag(event: PointerEvent) {
		if (draggedIndex === null) return;
		const { frequency, gain } = pointOf(event);
		const dragged = equalizerBands()[draggedIndex];
		updateBand(
			draggedIndex,
			hasGain(dragged.type)
				? { frequency, gain: gain - preamp.current - levelAt(measurement.current, frequency) }
				: { frequency }
		);
	}

	function pull(event: PointerEvent) {
		const found = event.button === 0 ? lineUnder(event) : null;
		if (found === null) return;
		const index = addBand(found.frequency, 0);
		if (index === undefined) return;
		(event.currentTarget as SVGSVGElement).setPointerCapture(event.pointerId);
		draggedIndex = index;
		hover = null;
	}

	function move(event: PointerEvent) {
		if (draggedIndex === null) hover = lineUnder(event);
		else drag(event);
	}

	function release() {
		draggedIndex = null;
	}

	function addAtPointer(event: MouseEvent) {
		if (event.target instanceof SVGCircleElement || hover !== null) return;
		const { frequency, gain } = pointOf(event);
		addBand(frequency, gain - preamp.current - levelAt(measurement.current, frequency));
	}

	function steer(event: KeyboardEvent, index: number) {
		const band = bands.current[index];
		const moves: Record<string, () => void> = {
			ArrowLeft: () => updateBand(index, { frequency: band.frequency / 1.06 }),
			ArrowRight: () => updateBand(index, { frequency: band.frequency * 1.06 }),
			ArrowUp: () => updateBand(index, { gain: band.gain + 0.5 }),
			ArrowDown: () => updateBand(index, { gain: band.gain - 0.5 }),
			Delete: () => removeBand(index),
			Backspace: () => removeBand(index)
		};
		const action = moves[event.key];
		if (action === undefined) return;
		event.preventDefault();
		event.stopPropagation();
		action();
	}
</script>

<div bind:clientWidth={width} bind:clientHeight={height} class="equalizer-plot">
	<svg
		bind:this={graph}
		{width}
		{height}
		role="group"
		aria-label="Curva do equalizador"
		style="position: absolute; inset: 0; touch-action: none; cursor: {hover === null
			? 'crosshair'
			: 'copy'}"
		onpointerdown={pull}
		onpointermove={move}
		onpointerup={release}
		onpointercancel={release}
		onpointerleave={() => (hover = null)}
		ondblclick={addAtPointer}
	>
		{#each gainTicks as tick (tick)}
			<line
				x1={MARGIN.left}
				x2={width - MARGIN.right}
				y1={gainAxis.map(tick)}
				y2={gainAxis.map(tick)}
				stroke="var(--outline)"
				stroke-dasharray={tick === 0 ? undefined : '3 4'}
				opacity="0.6"
			/>
			<text
				x={MARGIN.left - 6}
				y={gainAxis.map(tick) + 4}
				text-anchor="end"
				font-size="10"
				fill="var(--muted)">{tick}</text
			>
		{/each}
		{#each frequencyAxis.ticks() as tick (tick)}
			<line
				x1={frequencyAxis.map(tick)}
				x2={frequencyAxis.map(tick)}
				y1={MARGIN.top}
				y2={height - MARGIN.bottom}
				stroke="var(--outline)"
				opacity="0.35"
			/>
			<text
				x={frequencyAxis.map(tick)}
				y={height - 5}
				text-anchor="middle"
				font-size="10"
				fill="var(--muted)">{tick < 1000 ? tick : `${tick / 1000}k`}</text
			>
		{/each}
		{#if wanted !== undefined}
			<path
				d={curve(wanted)}
				fill="none"
				stroke="var(--muted)"
				stroke-width="2"
				stroke-dasharray="2 3"
			/>
		{/if}
		{#if showOriginal.current}
			<path d={curve(original)} fill="none" stroke="var(--success)" stroke-width="1.5" />
		{/if}
		{#if compared !== undefined}
			<path
				d={curve(compared)}
				fill="none"
				stroke="var(--warning)"
				stroke-width="2"
				stroke-dasharray="10 3"
			/>
		{/if}
		{#if showSelected.current}
			<path
				d={curve(single)}
				fill="none"
				stroke="var(--muted)"
				stroke-width="1.5"
				stroke-dasharray="6 4"
			/>
		{/if}
		<defs>
			<linearGradient
				id={heatIdentifier}
				gradientUnits="userSpaceOnUse"
				x1={MARGIN.left}
				x2={width - MARGIN.right}
				y1="0"
				y2="0"
			>
				{#each heat as color, index (index)}
					<stop offset={index / (heat.length - 1)} stop-color={color} />
				{/each}
			</linearGradient>
		</defs>
		<path
			d={curve(total)}
			fill="none"
			stroke="url(#{heatIdentifier})"
			stroke-width="3"
			stroke-linejoin="round"
			opacity={enabled.current ? 1 : 0.35}
		/>
		{#each bands.current as band, index (index)}
			<circle
				cx={frequencyAxis.map(band.frequency)}
				cy={gainAxis.map(
					heightOf(band) + preamp.current + levelAt(measurement.current, band.frequency)
				)}
				r={index === selected.current ? 9 : 7}
				fill={index === selected.current ? bandColor(bands.current, band) : 'var(--raised)'}
				stroke={activeList.includes(band) ? bandColor(bands.current, band) : 'var(--muted)'}
				stroke-width="2"
				tabindex="0"
				role="button"
				aria-label="Banda {index + 1}: {formatFrequency(band.frequency)}, {band.gain} dB"
				aria-pressed={index === selected.current}
				style="cursor: grab; outline: none"
				onfocus={() => equalizerChosenBand.set(index)}
				onpointerdown={(event) => grab(event, index)}
				ondblclick={() => removeBand(index)}
				onkeydown={(event) => steer(event, index)}
			/>
		{/each}
		{#if hover !== null}
			<g pointer-events="none">
				<circle
					cx={hover.x}
					cy={hover.y}
					r="8"
					fill="var(--raised)"
					stroke="var(--accent)"
					stroke-width="2"
				/>
				<path
					d="M{hover.x - 4} {hover.y}h8M{hover.x} {hover.y - 4}v8"
					stroke="var(--accent)"
					stroke-width="2"
				/>
				<text
					x={Math.min(hover.x + 12, width - 56)}
					y={hover.y - 8}
					font-size="11"
					fill="var(--text)">{formatFrequency(hover.frequency)}</text
				>
			</g>
		{/if}
	</svg>
</div>
