<script lang="ts">
	import { BIQUAD_GAIN_TYPES, LinearScale, LogScale, PathBuilder } from '@lotexiu/typescript';
	import type { TBiquadType } from '@lotexiu/typescript';
	import { frequencyRange, responseOf } from '$atlas/apps/equalizador/filters';
	import { TYPE_GUIDE } from '$atlas/apps/equalizador/guide-texts';
	import { LIMITS } from '$atlas/apps/equalizador/limits';

	const SHAPE = { width: 260, height: 70, samples: 80 };
	const FREQUENCIES = frequencyRange(SHAPE.samples);
	const frequencyAxis = new LogScale(
		[LIMITS.frequency.minimum, LIMITS.frequency.maximum],
		[0, SHAPE.width]
	);
	const gainAxis = new LinearScale([-24, 12], [SHAPE.height, 0], { clamp: true });

	let { type }: { type: TBiquadType } = $props();

	const path = $derived.by(() => {
		const narrow = type === 'peaking' || type === 'notch';
		const response = responseOf(
			[
				{
					type,
					frequency: 1000,
					gain: BIQUAD_GAIN_TYPES.includes(type) ? 9 : 0,
					quality: narrow ? 1.5 : 0.7,
					slope: 1,
					solo: false,
					mute: false
				}
			],
			FREQUENCIES
		);
		return PathBuilder.polygon(
			response.map((value, index) => ({
				x: frequencyAxis.map(FREQUENCIES[index]),
				y: gainAxis.map(value)
			})),
			false
		);
	});
</script>

<svg
	viewBox="0 0 {SHAPE.width} {SHAPE.height}"
	role="img"
	aria-label="Formato do filtro {TYPE_GUIDE[type].label}"
	style="width: 100%; display: block"
>
	<line x1="0" x2={SHAPE.width} y1={gainAxis.map(0)} y2={gainAxis.map(0)} stroke="var(--outline)" />
	<path d={path} fill="none" stroke="var(--accent)" stroke-width="3" />
</svg>
