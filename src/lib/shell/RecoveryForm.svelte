<script lang="ts">
	import { account } from '@lotexiu/atlas/system/account';
	import { loginBusy, loginProblem, loginText, openLoginForm, submitRecovery } from '@lotexiu/atlas/system/login';
	import { fromReactive } from '@lotexiu/svelte';
	import PasswordField from '$lib/ui/PasswordField.svelte';

	const current = fromReactive(account);
	const text = fromReactive(loginText);
	const problem = fromReactive(loginProblem);
	const busy = fromReactive(loginBusy);

	let hint = $state('');

	function submit(event: SubmitEvent) {
		event.preventDefault();
		void submitRecovery(hint);
	}
</script>

<form class="login-form" onsubmit={submit}>
	{#if current.current.hint !== ''}
		<p class="login-note">Sua dica: <strong>{current.current.hint}</strong></p>
	{/if}
	<p class="login-note">Esta conta só existe neste navegador, então você mesmo troca a senha. Seus arquivos continuam aqui. Deixe em branco para entrar sem senha.</p>
	<PasswordField label="Senha nova" autoComplete="new-password" focused value={text.current} change={(value) => loginText.set(value)} />
	{#if text.current !== ''}
		<input class="field" aria-label="Dica" placeholder="Dica para lembrar (opcional)" bind:value={hint} />
	{/if}
	<p class="login-problem" role="alert">{problem.current ?? ''}</p>
	<button type="submit" class="btn" data-kind="primary" disabled={busy.current}>{text.current === '' ? 'Entrar sem senha' : 'Trocar a senha e entrar'}</button>
	<button type="button" class="login-link" onclick={openLoginForm}>Voltar</button>
</form>
