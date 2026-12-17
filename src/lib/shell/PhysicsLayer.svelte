<script lang="ts">
	import { EFFECT_BY_ID, mouseEffect } from '$atlas/effects/registry';
	import { fromReactive } from '@lotexiu/svelte';
	import CanvasLayer from './CanvasLayer.svelte';

	const effectIdentifier = fromReactive(mouseEffect);
	const program = $derived(EFFECT_BY_ID.has(effectIdentifier.current) ? `effect:${effectIdentifier.current}` : undefined);
</script>

{#if program !== undefined}
	<CanvasLayer {program} layer="effect" className="physics-layer" interactive={true} />
{/if}
