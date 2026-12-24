<script lang="ts">
	import { account, hasPassword } from '@lotexiu/atlas/system/account';
	import { hintIsVisible, loginBusy, loginProblem, loginText, openRecovery, submitLogin } from '@lotexiu/atlas/system/login';
	import { fromReactive } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';
	import PasswordField from '$lib/ui/PasswordField.svelte';

	const current = fromReactive(account);
	const secured = fromReactive(hasPassword);
	const text = fromReactive(loginText);
	const problem = fromReactive(loginProblem);
	const busy = fromReactive(loginBusy);
	const hintIsShown = fromReactive(hintIsVisible);

	function typed(value: string) {
		loginText.set(value);
		loginProblem.set(undefined);
	}

	function submit(event: SubmitEvent) {
		event.preventDefault();
		void submitLogin();
	}

	function focusOnMount(element: HTMLElement) {
		queueMicrotask(() => element.focus());
	}
</script>

{#if secured.current}
	<form class="login-form" data-problem={problem.current === undefined ? undefined : ''} onsubmit={submit}>
		<PasswordField label="Senha" autoComplete="current-password" focused value={text.current} change={typed}>
			<button type="submit" class="window-button" aria-label="Entrar" disabled={busy.current}><Icon name="ArrowRight" /></button>
		</PasswordField>
		<p class="login-problem" role="alert">{problem.current ?? ''}{hintIsShown.current ? ` Dica: ${current.current.hint}` : ''}</p>
		<button type="button" class="login-link" onclick={openRecovery}>Esqueci a senha</button>
	</form>
{:else}
	<form class="login-form" onsubmit={submit}>
		<button type="submit" class="btn" data-kind="primary" {@attach focusOnMount}><Icon name="LogIn" /> Entrar</button>
	</form>
{/if}
