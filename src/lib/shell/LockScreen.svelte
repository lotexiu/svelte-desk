<script lang="ts">
	import { now } from '@lotexiu/atlas/core/clock';
	import { locked, unlockScreen } from '@lotexiu/atlas/core/lock';
	import { focusTrap, fromReactive } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';

	const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });
	const dateFormat = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

	const isLocked = fromReactive(locked);
	const current = fromReactive(now);

	$effect(() => {
		if (!isLocked.current) return;
		const handleKey = (event: KeyboardEvent) => {
			if (event.key === 'Enter' || event.key === ' ' || event.key === 'Escape') {
				event.preventDefault();
				unlockScreen();
			}
		};
		window.addEventListener('keydown', handleKey, true);
		return () => window.removeEventListener('keydown', handleKey, true);
	});
</script>

{#if isLocked.current}
	<div class="lock-screen" role="dialog" aria-modal="true" aria-label="Tela de bloqueio" {@attach focusTrap()}>
		<strong class="lock-time">{timeFormat.format(current.current)}</strong>
		<span class="lock-date">{dateFormat.format(current.current)}</span>
		<button type="button" class="btn" data-kind="primary" onclick={unlockScreen}><Icon name="LockOpen" /> Desbloquear</button>
		<span class="small">ou pressione Enter. É só demonstração: não há senha.</span>
	</div>
{/if}
