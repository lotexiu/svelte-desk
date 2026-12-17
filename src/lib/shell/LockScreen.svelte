<script lang="ts">
	import { FocusUtils } from '@lotexiu/dom';
	import { now } from '$atlas/core/clock';
	import { locked, unlockScreen } from '$atlas/core/lock';
	import { reactive } from '$lib/reactive.svelte';
	import Icon from '$lib/ui/Icon.svelte';

	const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });
	const dateFormat = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

	const isLocked = reactive(locked);
	const current = reactive(now);
	let panel: HTMLElement | null = $state(null);

	$effect(() => {
		if (panel === null) return;
		const stopTrap = FocusUtils.trap(panel);
		const handleKey = (event: KeyboardEvent) => {
			if (event.key === 'Enter' || event.key === ' ' || event.key === 'Escape') {
				event.preventDefault();
				unlockScreen();
			}
		};
		window.addEventListener('keydown', handleKey, true);
		return () => {
			stopTrap();
			window.removeEventListener('keydown', handleKey, true);
		};
	});
</script>

{#if isLocked.current}
	<div bind:this={panel} class="lock-screen" role="dialog" aria-modal="true" aria-label="Tela de bloqueio">
		<strong class="lock-time">{timeFormat.format(current.current)}</strong>
		<span class="lock-date">{dateFormat.format(current.current)}</span>
		<button type="button" class="btn" data-kind="primary" onclick={unlockScreen}><Icon name="LockOpen" /> Desbloquear</button>
		<span class="small">ou pressione Enter. É só demonstração: não há senha.</span>
	</div>
{/if}
