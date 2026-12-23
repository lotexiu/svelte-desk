<script lang="ts">
	import { whileElementVisible } from '@lotexiu/atlas/ui/while-visible';
	import { FrameUtils, PathBuilder } from '@lotexiu/typescript';

	const SIZE = 220;
	const CENTER = { x: SIZE / 2, y: SIZE / 2 };
	const RADIUS = 100;
	const DEGREES_PER_HOUR = 30;
	const DEGREES_PER_MINUTE = 6;

	type TMark = { readonly index: number; readonly x1: number; readonly y1: number; readonly x2: number; readonly y2: number; readonly width: number };
	type TLabel = { readonly text: number; readonly x: number; readonly y: number };

	const MINUTE_MARKS: readonly TMark[] = Array.from({ length: 60 }, (_unused, index) => {
		const outer = PathBuilder.polar(CENTER, RADIUS, index * DEGREES_PER_MINUTE);
		const inner = PathBuilder.polar(CENTER, RADIUS - (index % 5 === 0 ? 10 : 4), index * DEGREES_PER_MINUTE);
		return { index, x1: outer.x, y1: outer.y, x2: inner.x, y2: inner.y, width: index % 5 === 0 ? 2 : 1 };
	});

	const HOUR_LABELS: readonly TLabel[] = Array.from({ length: 12 }, (_unused, index) => {
		const position = PathBuilder.polar(CENTER, RADIUS - 22, index * DEGREES_PER_HOUR);
		return { text: index === 0 ? 12 : index, x: position.x, y: position.y + 4 };
	});

	let now = $state(new Date());

	const seconds = $derived(now.getSeconds() + now.getMilliseconds() / 1000);
	const minutes = $derived(now.getMinutes() + seconds / 60);
	const hours = $derived((now.getHours() % 12) + minutes / 60);
	const hourTip = $derived(PathBuilder.polar(CENTER, 52, hours * DEGREES_PER_HOUR));
	const minuteTip = $derived(PathBuilder.polar(CENTER, 76, minutes * DEGREES_PER_MINUTE));
	const secondTip = $derived(PathBuilder.polar(CENTER, 88, seconds * DEGREES_PER_MINUTE));

	const followTime = (element: Element) =>
		whileElementVisible(element, () => {
			let cancel = () => {};
			const frame = () => {
				now = new Date();
				cancel = FrameUtils.schedule(frame);
			};
			cancel = FrameUtils.schedule(frame);
			return () => cancel();
		});
</script>

<svg width={SIZE} height={SIZE} role="img" aria-label="Relógio analógico" {@attach followTime}>
	<circle cx={CENTER.x} cy={CENTER.y} r={RADIUS + 8} fill="var(--raised)" stroke="var(--outline)" stroke-width="2" />
	{#each MINUTE_MARKS as mark (mark.index)}
		<line x1={mark.x1} y1={mark.y1} x2={mark.x2} y2={mark.y2} stroke="var(--muted)" stroke-width={mark.width} />
	{/each}
	{#each HOUR_LABELS as label (label.text)}
		<text x={label.x} y={label.y} text-anchor="middle" font-size="12" fill="var(--text)">{label.text}</text>
	{/each}
	<line x1={CENTER.x} y1={CENTER.y} x2={hourTip.x} y2={hourTip.y} stroke="var(--text)" stroke-width="5" stroke-linecap="round" />
	<line x1={CENTER.x} y1={CENTER.y} x2={minuteTip.x} y2={minuteTip.y} stroke="var(--text)" stroke-width="3.5" stroke-linecap="round" />
	<line x1={CENTER.x} y1={CENTER.y} x2={secondTip.x} y2={secondTip.y} stroke="var(--accent)" stroke-width="1.5" stroke-linecap="round" />
	<circle cx={CENTER.x} cy={CENTER.y} r="5" fill="var(--accent)" />
</svg>
