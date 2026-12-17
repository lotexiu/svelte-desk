<script lang="ts">
	import { PointerUtils } from '@lotexiu/dom';
	import type { Slider } from '@lotexiu/typescript';
	import { track, part } from '$lib/reactive.svelte';

	let { control, label }: { control: Slider; label: string } = $props();

	let trackElement: HTMLDivElement | null = $state(null);
	const ratio = $derived(track(() => control.ratio()));
	const text = $derived(track(() => control.text()));

	const offsetOf = (event: PointerEvent) => PointerUtils.offset(event, trackElement!, control.orientation);
</script>

<div class="row" style="width: 100%" {@attach part(control, 'root')}>
	<div
		bind:this={trackElement}
		class="slider-track grow"
		style="min-width: 80px"
		role="presentation"
		onpointerdown={(event) => {
			event.currentTarget.setPointerCapture(event.pointerId);
			control.pointerDown(...offsetOf(event));
		}}
		onpointermove={(event) => control.pointerMove(...offsetOf(event))}
		onpointerup={() => control.pointerUp()}
		onpointercancel={() => control.pointerUp()}
	>
		<div class="slider-range" style:width="{ratio.current * 100}%"></div>
		<div class="slider-thumb" aria-label={label} style:left="{ratio.current * 100}%" onkeydown={control.keydown} {@attach part(control, 'thumb')}></div>
	</div>
	<span class="mono small" style="min-width: 44px; text-align: right">{text.current}</span>
</div>
