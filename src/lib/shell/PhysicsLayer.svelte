<script lang="ts">
	import { fromReactive } from '@lotexiu/svelte';
	import { LENS_ID } from '@lotexiu/atlas/effects/info';
	import { EFFECT_BY_ID, mouseEffect } from '@lotexiu/atlas/effects/registry';
	import CanvasLayer from './CanvasLayer.svelte';
	import LensLayer from './LensLayer.svelte';

	const effectIdentifier = fromReactive(mouseEffect);
	const program = $derived(
		EFFECT_BY_ID.has(effectIdentifier.current) ? `effect:${effectIdentifier.current}` : undefined
	);
</script>

{#if effectIdentifier.current === LENS_ID}
	<LensLayer />
{:else if program !== undefined}
	<CanvasLayer {program} layer="effect" className="physics-layer" interactive={true} />
{/if}
