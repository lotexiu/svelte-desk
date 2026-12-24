<script lang="ts">
	import { notify } from '@lotexiu/atlas/core/notifications';
	import { changePassword, hasPassword } from '@lotexiu/atlas/system/account';
	import { fromReactive } from '@lotexiu/svelte';
	import PasswordField from '$lib/ui/PasswordField.svelte';

	let { close }: { close: () => void } = $props();

	const secured = fromReactive(hasPassword);

	let current = $state('');
	let next = $state('');
	let hint = $state('');

	async function save(event: SubmitEvent) {
		event.preventDefault();
		if (!(await changePassword(current, next, hint))) return;
		const removed = next === '';
		notify(removed ? 'Conta sem senha' : 'Senha guardada', removed ? 'Agora é só apertar Entrar.' : 'Ela será pedida ao entrar e ao desbloquear.');
		close();
	}
</script>

<form class="grid" style="gap: 8px" onsubmit={save}>
	{#if secured.current}
		<PasswordField label="Senha atual" autoComplete="current-password" focused value={current} change={(value) => (current = value)} />
	{/if}
	<PasswordField label={secured.current ? 'Senha nova (vazia remove)' : 'Senha nova'} autoComplete="new-password" focused={!secured.current} value={next} change={(value) => (next = value)} />
	{#if next !== ''}
		<input class="field" aria-label="Dica" placeholder="Dica para lembrar (opcional)" bind:value={hint} />
	{/if}
	<div class="row">
		<button type="submit" class="btn" data-size="small" data-kind="primary" disabled={!secured.current && next === ''}>Guardar</button>
		<button type="button" class="btn" data-size="small" onclick={close}>Cancelar</button>
	</div>
</form>
