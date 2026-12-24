<script lang="ts">
	import { systemPhase } from '@lotexiu/atlas/system/phase';
	import { fromReactive } from '@lotexiu/svelte';
	import ClockFace from './ClockFace.svelte';
	import LoginScreen from './LoginScreen.svelte';
	import PowerScreen from './PowerScreen.svelte';

	const phase = fromReactive(systemPhase);
</script>

{#if phase.current === 'login' || phase.current === 'locked'}
	<LoginScreen />
{:else if phase.current === 'resting'}
	<div class="rest-screen" role="img" aria-label="Descanso de tela"><div><div><ClockFace /></div></div></div>
{:else if phase.current !== 'desktop'}
	<PowerScreen phase={phase.current} />
{/if}
