<script lang="ts">
	import { Spring } from '@lotexiu/typescript';
	import { createLensMap } from '@lotexiu/atlas/effects/lens/map';

	const LENS_DIAMETER = 210;
	const MAGNIFICATION = 2.2;
	const FILTER_ID = 'atlas-lens';
	const FOLLOW = { stiffness: 380, damping: 30 };
	const PRESS = { stiffness: 320, damping: 13 };
	const PRESSED_SCALE = 1.22;
	const HIDDEN_POSITION = -1000;
	const refracts = typeof navigator !== 'undefined' && navigator.userAgent.includes('Chrome');

	const horizontal = new Spring(HIDDEN_POSITION, FOLLOW);
	const vertical = new Spring(HIDDEN_POSITION, FOLLOW);
	const press = new Spring(1, PRESS);
	const map = createLensMap(LENS_DIAMETER, MAGNIFICATION);

	let lens: HTMLDivElement | null = $state(null);

	$effect(() => {
		if (lens === null) return;
		const element = lens;
		const offset = LENS_DIAMETER / 2;
		const place = () => {
			element.style.transform = `translate3d(${horizontal.value() - offset}px, ${vertical.value() - offset}px, 0) scale(${press.value()})`;
		};
		let seen = false;
		const handleMove = (event: PointerEvent) => {
			if (!seen) {
				seen = true;
				horizontal.jump(event.clientX);
				vertical.jump(event.clientY);
				element.dataset.visible = '';
			}
			horizontal.set(event.clientX);
			vertical.set(event.clientY);
		};
		const handleDown = () => press.set(PRESSED_SCALE);
		const handleUp = () => press.set(1);
		const handleLeave = () => {
			seen = false;
			delete element.dataset.visible;
		};
		const stopHorizontal = horizontal.value.subscribe(place);
		const stopVertical = vertical.value.subscribe(place);
		const stopPress = press.value.subscribe(place);
		window.addEventListener('pointermove', handleMove, { passive: true });
		window.addEventListener('pointerdown', handleDown, { passive: true });
		window.addEventListener('pointerup', handleUp, { passive: true });
		document.documentElement.addEventListener('pointerleave', handleLeave);
		return () => {
			stopHorizontal();
			stopVertical();
			stopPress();
			window.removeEventListener('pointermove', handleMove);
			window.removeEventListener('pointerdown', handleDown);
			window.removeEventListener('pointerup', handleUp);
			document.documentElement.removeEventListener('pointerleave', handleLeave);
			horizontal.stop();
			vertical.stop();
			press.stop();
		};
	});
</script>

{#if refracts}
	<svg width="0" height="0" style="position: absolute" aria-hidden="true">
		<filter
			id={FILTER_ID}
			filterUnits="userSpaceOnUse"
			x="0"
			y="0"
			width={LENS_DIAMETER}
			height={LENS_DIAMETER}
			color-interpolation-filters="sRGB"
		>
			<feImage
				href={map.url}
				x="0"
				y="0"
				width={LENS_DIAMETER}
				height={LENS_DIAMETER}
				result="map"
			/>
			<feDisplacementMap
				in="SourceGraphic"
				in2="map"
				scale={map.scale}
				xChannelSelector="R"
				yChannelSelector="G"
			/>
		</filter>
	</svg>
{/if}
<div
	bind:this={lens}
	class="lens"
	data-refract={refracts}
	style="width: {LENS_DIAMETER}px; height: {LENS_DIAMETER}px; {refracts
		? `backdrop-filter: url(#${FILTER_ID}) saturate(1.25)`
		: ''}"
	aria-hidden="true"
></div>
