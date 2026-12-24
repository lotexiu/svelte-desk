<script lang="ts">
	import { unreadNotifications } from '@lotexiu/atlas/core/notifications';
	import { account } from '@lotexiu/atlas/system/account';
	import { loginStage, openLoginForm } from '@lotexiu/atlas/system/login';
	import { restart, shutDown, suspend } from '@lotexiu/atlas/system/power';
	import { focusTrap, fromReactive } from '@lotexiu/svelte';
	import Avatar from '$lib/ui/Avatar.svelte';
	import Icon from '$lib/ui/Icon.svelte';
	import ClockFace from './ClockFace.svelte';
	import RecoveryForm from './RecoveryForm.svelte';
	import SignInForm from './SignInForm.svelte';

	const stage = fromReactive(loginStage);
	const unread = fromReactive(unreadNotifications);
	const current = fromReactive(account);

	function openFromCover() {
		if (stage.current === 'cover') openLoginForm();
	}

	function openOnClick(element: HTMLElement) {
		element.addEventListener('click', openFromCover);
		return () => element.removeEventListener('click', openFromCover);
	}
</script>

<div class="login-screen" data-stage={stage.current} role="dialog" aria-modal="true" aria-label="Tela de entrada" tabindex="-1" {@attach openOnClick} {@attach focusTrap()}>
	<div class="login-center">
		<ClockFace />
		{#if stage.current === 'cover'}
			{#if unread.current > 0}
				<span class="login-notices"><Icon name="Bell" size={15} /> {unread.current === 1 ? '1 notificação nova' : `${unread.current} notificações novas`}</span>
			{/if}
		{:else}
			<div class="login-person">
				<Avatar />
				<strong>{current.current.name}</strong>
				{#if stage.current === 'form'}
					<SignInForm />
				{:else}
					<RecoveryForm />
				{/if}
			</div>
		{/if}
	</div>
	{#if stage.current === 'cover'}
		<div class="login-invite"><Icon name="ChevronUp" size={20} /> Clique ou aperte uma tecla para entrar</div>
	{/if}
	<div class="login-actions">
		<button type="button" class="btn" data-icon aria-label="Suspender" title="Suspender" onclick={suspend}><Icon name="Moon" /></button>
		<button type="button" class="btn" data-icon aria-label="Reiniciar" title="Reiniciar" onclick={() => restart()}><Icon name="RotateCw" /></button>
		<button type="button" class="btn" data-icon aria-label="Desligar" title="Desligar" onclick={() => shutDown()}><Icon name="Power" /></button>
	</div>
</div>
