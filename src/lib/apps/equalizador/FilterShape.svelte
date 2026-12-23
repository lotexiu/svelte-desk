<script lang="ts">
	import { LinearScale, LogScale, PathBuilder } from '@lotexiu/typescript';
	import { frequencyRange, responseOf } from '@lotexiu/atlas/apps/equalizador/filters';
	import { TYPE_GUIDE } from '@lotexiu/atlas/apps/equalizador/guide-texts';
	import type { TBandKind } from '@lotexiu/atlas/apps/equalizador/kinds';
	import { LIMITS } from '@lotexiu/atlas/apps/equalizador/limits';
	import { FILTER_EXAMPLES } from '@lotexiu/atlas/apps/equalizador/presets';

	const SHAPE = { width: 260, height: 70, samples: 80 };
	const FREQUENCIES = frequencyRange(SHAPE.samples);
	const frequencyAxis = new LogScale(
		[LIMITS.frequency.minimum, LIMITS.frequency.maximum],
		[0, SHAPE.width]
	);
	const gainAxis = new LinearScale([-24, 12], [SHAPE.height, 0], { clamp: true });

	let { type }: { type: TBandKind } = $props();

	const path = $derived.by(() => {
		const response = responseOf([FILTER_EXAMPLES[type]], FREQUENCIES);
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
