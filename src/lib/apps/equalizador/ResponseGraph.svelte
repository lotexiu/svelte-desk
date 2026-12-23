<script lang="ts">
	import { LinearScale, LogScale, NumberFieldUtils, PathBuilder } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import { activeBands, frequencyRange, responseOf } from '@lotexiu/atlas/apps/equalizador/filters';
	import { levelAt } from '@lotexiu/atlas/apps/equalizador/formats';
	import { bandColor, heatColors } from '@lotexiu/atlas/apps/equalizador/heat';
	import { hasGain, usesControl } from '@lotexiu/atlas/apps/equalizador/kinds';
	import { LIMITS } from '@lotexiu/atlas/apps/equalizador/limits';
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
		selectBand,
		selectedLineShown,
		targetCurve,
		updateBand
	} from '@lotexiu/atlas/apps/equalizador/state';
	import type { TBand } from '@lotexiu/atlas/apps/equalizador/types';

	const COMPACT_HEIGHT = 170;
	const MARGIN = { top: 10, right: 10, bottom: 18, left: 34 };
	const SAMPLES = 240;
	const GAIN_TICKS = [-24, -18, -12, -6, 0, 6, 12, 18, 24];
	const COMPACT_GAIN_TICKS = [-24, -12, 0, 12, 24];
	const LINE_REACH = 14;
	const DOT_REACH = 20;
	const DRAG_THRESHOLD = 3;
	const FREQUENCIES = frequencyRange(SAMPLES);
	const QUALITY_WHEEL_STEP = 1.12;
	const QUALITY_OFFSET = 0.05;
	const MINIMUM_WHEEL_CEILING = 20;
	const GAIN_WHEEL_STEP = 0.5;
	const heatIdentifier = `equalizer-heat-${Math.random().toString(36).slice(2)}`;

	const heightOf = (band: TBand) => (hasGain(band.type) ? band.gain : 0);

	type TDragged = { index: number; startX: number; startY: number; offset: number; moved: boolean };

	let width = $state(720);
	let height = $state(230);
	let graph: SVGSVGElement | null = $state(null);
	let dragged: TDragged | null = null;
	let bandAddedByPress: { index: number; pressesSince: number } | undefined = undefined;
	let hover: { x: number; y: number; frequency: number } | null = $state(null);
	let overDot = $state(false);
	let dragging = $state(false);
	let focused = $state(false);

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
	const selectedBand = $derived(bands.current[selected.current]);
	const cursor = $derived(
		dragging ? 'grabbing' : overDot ? 'grab' : hover === null ? 'crosshair' : 'copy'
	);

	const curve = (values: readonly number[]) =>
		PathBuilder.polygon(
			values.map((value, index) => ({
				x: frequencyAxis.map(FREQUENCIES[index]),
				y: gainAxis.map(value)
			})),
			false
		);

	const lineAt = (frequency: number) =>
		responseOf(activeList, [frequency])[0] +
		preamp.current +
		levelAt(measurement.current, frequency);

	const dotY = (band: TBand) =>
		gainAxis.map(heightOf(band) + preamp.current + levelAt(measurement.current, band.frequency));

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

	function dotNear(horizontal: number, vertical: number) {
		let nearest: { index: number; distance: number } | undefined;
		bands.current.forEach((band, index) => {
			const distance = Math.hypot(
				horizontal - frequencyAxis.map(band.frequency),
				vertical - dotY(band)
			);
			if (distance > DOT_REACH) return;
			if (
				nearest === undefined ||
				distance < nearest.distance ||
				(distance === nearest.distance && index === selected.current)
			)
				nearest = { index, distance };
		});
		return nearest?.index;
	}

	function lineUnder(event: { clientX: number; clientY: number }) {
		if (bands.current.length >= LIMITS.bands) return null;
		const { horizontal, vertical, frequency } = pointOf(event);
		if (dotNear(horizontal, vertical) !== undefined) return null;
		return Math.abs(vertical - gainAxis.map(lineAt(frequency))) <= LINE_REACH
			? { x: horizontal, y: vertical, frequency }
			: null;
	}

	$effect(() => {
		if (graph === null) return;
		const surface = graph;
		const adjust = (event: WheelEvent) => {
			event.preventDefault();
			const delta = NumberFieldUtils.wheelDelta(event);
			if (delta === 0) return;
			const index = equalizerSelected();
			const band = equalizerBands()[index];
			const upward = delta < 0;
			if (event.shiftKey) {
				if (!usesControl(band.type, 'gain')) return;
				const stepped =
					Math.round((band.gain + (upward ? GAIN_WHEEL_STEP : -GAIN_WHEEL_STEP)) / GAIN_WHEEL_STEP) *
					GAIN_WHEEL_STEP;
				updateBand(index, {
					gain: Math.min(Math.max(stepped, LIMITS.gain.minimum), LIMITS.gain.maximum)
				});
				return;
			}
			if (!usesControl(band.type, 'quality')) return;
			const stepped =
				(band.quality + QUALITY_OFFSET) * (upward ? QUALITY_WHEEL_STEP : 1 / QUALITY_WHEEL_STEP) -
				QUALITY_OFFSET;
			updateBand(index, {
				quality: Math.min(Math.max(stepped, 0), Math.max(MINIMUM_WHEEL_CEILING, band.quality))
			});
		};
		surface.addEventListener('wheel', adjust, { passive: false });
		return () => surface.removeEventListener('wheel', adjust);
	});

	function startDrag(event: PointerEvent, index: number, offset: number) {
		const surface = event.currentTarget as SVGSVGElement;
		surface.setPointerCapture(event.pointerId);
		surface.focus({ preventScroll: true });
		const { horizontal, vertical } = pointOf(event);
		dragged = { index, startX: horizontal, startY: vertical, offset, moved: false };
		equalizerChosenBand.set(index);
		hover = null;
		dragging = true;
	}

	function drag(event: PointerEvent) {
		if (dragged === null) return;
		const { horizontal, vertical } = pointOf(event);
		if (
			!dragged.moved &&
			Math.hypot(horizontal - dragged.startX, vertical - dragged.startY) < DRAG_THRESHOLD
		)
			return;
		dragged.moved = true;
		const frequency = frequencyAxis.invert(horizontal);
		const gain = gainAxis.invert(vertical - dragged.offset);
		const band = equalizerBands()[dragged.index];
		updateBand(
			dragged.index,
			hasGain(band.type)
				? { frequency, gain: gain - preamp.current - levelAt(measurement.current, frequency) }
				: { frequency }
		);
	}

	function pull(event: PointerEvent) {
		if (event.button !== 0) return;
		if (bandAddedByPress !== undefined) bandAddedByPress.pressesSince += 1;
		const { horizontal, vertical } = pointOf(event);
		const near = dotNear(horizontal, vertical);
		if (near !== undefined) {
			startDrag(event, near, vertical - dotY(bands.current[near]));
			return;
		}
		const found = lineUnder(event);
		if (found === null) {
			(event.currentTarget as SVGSVGElement).focus({ preventScroll: true });
			return;
		}
		const index = addBand(found.frequency, 0);
		if (index === undefined) return;
		bandAddedByPress = { index, pressesSince: 0 };
		startDrag(event, index, 0);
	}

	function move(event: PointerEvent) {
		if (dragged !== null) {
			drag(event);
			return;
		}
		const { horizontal, vertical } = pointOf(event);
		overDot = dotNear(horizontal, vertical) !== undefined;
		hover = lineUnder(event);
	}

	function release() {
		dragged = null;
		dragging = false;
	}

	function leave() {
		hover = null;
		overDot = false;
	}

	function toggleAtPointer(event: MouseEvent) {
		const { horizontal, vertical, frequency, gain } = pointOf(event);
		const near = dotNear(horizontal, vertical);
		const addedByThisDoubleClick = bandAddedByPress;
		bandAddedByPress = undefined;
		if (near !== undefined) {
			if (addedByThisDoubleClick?.index === near && addedByThisDoubleClick.pressesSince === 1) return;
			removeBand(near);
			return;
		}
		if (hover !== null) return;
		addBand(frequency, gain - preamp.current - levelAt(measurement.current, frequency));
	}

	function steer(event: KeyboardEvent) {
		const index = selected.current;
		const band = bands.current[index];
		const moves: Record<string, () => void> = {
			ArrowLeft: () => updateBand(index, { frequency: band.frequency / 1.06 }),
			ArrowRight: () => updateBand(index, { frequency: band.frequency * 1.06 }),
			ArrowUp: () => updateBand(index, { gain: band.gain + 0.5 }),
			ArrowDown: () => updateBand(index, { gain: band.gain - 0.5 }),
			PageUp: () => selectBand(index - 1),
			PageDown: () => selectBand(index + 1),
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
		role="application"
		aria-label="Curva do equalizador. Banda {selected.current + 1} selecionada: {formatFrequency(
			selectedBand.frequency
		)}, {selectedBand.gain} dB. Setas movem, Page Up e Page Down trocam de banda, Delete remove."
		tabindex="0"
		style="position: absolute; inset: 0; touch-action: none; outline: none; cursor: {cursor}"
		onkeydown={steer}
		onfocus={() => (focused = true)}
		onblur={() => (focused = false)}
		onpointerdown={pull}
		onpointermove={move}
		onpointerup={release}
		onpointercancel={release}
		onpointerleave={leave}
		ondblclick={toggleAtPointer}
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
				cy={dotY(band)}
				r={index === selected.current ? 9 : 7}
				fill={index === selected.current ? bandColor(bands.current, band) : 'var(--raised)'}
				stroke={activeList.includes(band) ? bandColor(bands.current, band) : 'var(--muted)'}
				stroke-width={index === selected.current && focused ? 4 : 2}
				pointer-events="none"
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
