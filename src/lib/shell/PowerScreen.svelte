<script lang="ts">
	import { powerMessage, wake } from '@lotexiu/atlas/system/power';
	import { fromReactive } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';

	let { phase }: { phase: string } = $props();

	const message = fromReactive(powerMessage);
</script>

{#if phase === 'off' || phase === 'suspended'}
	<div class="power-screen" data-phase={phase}>
		<button type="button" class="power-button" aria-label={phase === 'off' ? 'Ligar' : 'Acordar'} onclick={wake} {@attach (element) => element.focus()}><Icon name="Power" size={30} /></button>
		<small>{phase === 'off' ? 'Desligado. Aperte o botão ou uma tecla para ligar.' : 'Suspenso. Aperte uma tecla para voltar.'}</small>
	</div>
{:else}
	<div class="power-screen" data-phase={phase} role="status">
		<span class="power-logo"><Icon name="LayoutGrid" size={40} /></span>
		<span class="power-dots" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
		<p>{message.current}…</p>
	</div>
{/if}
