<script lang="ts">
	import { PathBuilder, Spring } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';

	const WIDTH = 320;
	const HEIGHT = 220;
	const START_ANGLE = -120;
	const END_ANGLE = 120;
	const RADIUS = 110;
	const ZONES = [{ until: 0.6, color: 'var(--success)' }, { until: 0.85, color: 'var(--warning)' }, { until: 1, color: 'var(--danger)' }];

	let { value, maximum = 100, label }: { value: number; maximum?: number; label: string } = $props();

	const spring = new Spring(0, { stiffness: 90, damping: 9 });
	const springValue = fromReactive(spring.value);
	const center = { x: WIDTH / 2, y: HEIGHT / 2 + 20 };

	$effect(() => spring.set(value));

	const ratio = $derived(Math.max(0, Math.min(1, springValue.current / maximum)));
	const angleOf = (fraction: number) => START_ANGLE + (END_ANGLE - START_ANGLE) * fraction;
	const needleTip = $derived(PathBuilder.polar(center, RADIUS - 18, angleOf(ratio)));
</script>

<svg width={WIDTH} height={HEIGHT} role="img" aria-label="{label}: {Math.round(value)}" style="max-width: 100%">
	{#each ZONES as zone, index (zone.until)}
		<path d={PathBuilder.arc(center, RADIUS, angleOf(ZONES[index - 1]?.until ?? 0), angleOf(zone.until))} fill="none" stroke={zone.color} stroke-width="14" opacity="0.35" />
	{/each}
	<path d={PathBuilder.arc(center, RADIUS, angleOf(0), angleOf(Math.max(0.001, ratio)))} fill="none" stroke="var(--accent)" stroke-width="14" stroke-linecap="round" />
	<line x1={center.x} y1={center.y} x2={needleTip.x} y2={needleTip.y} stroke="var(--text)" stroke-width="3" stroke-linecap="round" />
	<circle cx={center.x} cy={center.y} r="8" fill="var(--text)" />
	<text x={center.x} y={center.y + 44} text-anchor="middle" font-size="28" font-weight="700" fill="var(--text)">{Math.round(springValue.current)}</text>
	<text x={center.x} y={center.y + 62} text-anchor="middle" font-size="11" fill="var(--muted)">{label}</text>
</svg>
