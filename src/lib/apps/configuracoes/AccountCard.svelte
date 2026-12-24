<script lang="ts">
	import { openAppById } from '@lotexiu/atlas/shell/actions';
	import { account, accountProblem, AVATAR_ICONS, chooseAvatarIcon, chooseAvatarImage, hasPassword, isAvatarIcon, NAME_LIMIT, renameAccount } from '@lotexiu/atlas/system/account';
	import { fromReactive } from '@lotexiu/svelte';
	import Avatar from '$lib/ui/Avatar.svelte';
	import Icon from '$lib/ui/Icon.svelte';
	import PasswordForm from './PasswordForm.svelte';

	const current = fromReactive(account);
	const secured = fromReactive(hasPassword);
	const problem = fromReactive(accountProblem);

	let editing = $state(false);
	let picker: HTMLInputElement | null = $state(null);

	function rename(field: HTMLInputElement) {
		renameAccount(field.value);
		field.value = account().name;
	}

	function receive(event: Event & { currentTarget: HTMLInputElement }) {
		const file = event.currentTarget.files?.[0];
		if (file !== undefined) void chooseAvatarImage(file);
		event.currentTarget.value = '';
	}

	function edit() {
		accountProblem.set(undefined);
		editing = true;
	}
</script>

<div class="card">
	<h3>Conta</h3>
	<div class="account-head">
		<Avatar />
		<div class="grid grow" style="gap: 8px">
			<input class="field" aria-label="Seu nome" maxlength={NAME_LIMIT} value={current.current.name} onblur={(event) => rename(event.currentTarget)} onkeydown={(event) => event.key === 'Enter' && event.currentTarget.blur()} />
			<div class="row" style="gap: 6px">
				<button type="button" class="btn" data-size="small" onclick={() => picker?.click()}><Icon name="ImagePlus" size={14} /> Escolher foto</button>
				<button type="button" class="btn" data-size="small" onclick={() => openAppById('camera')}>Tirar foto</button>
				<input bind:this={picker} type="file" accept="image/*" hidden onchange={receive} />
			</div>
		</div>
	</div>
	<div class="avatar-choices">
		<button type="button" class="avatar-choice" aria-label="Iniciais" title="Iniciais" aria-pressed={current.current.picture === undefined} onclick={() => chooseAvatarIcon(undefined)}><b>Aa</b></button>
		{#each AVATAR_ICONS as icon (icon)}
			<button type="button" class="avatar-choice" aria-label="Desenho {icon}" aria-pressed={isAvatarIcon(current.current.picture, icon)} onclick={() => chooseAvatarIcon(icon)}><Icon name={icon} size={20} /></button>
		{/each}
	</div>
	{#if editing}
		<PasswordForm close={() => (editing = false)} />
	{:else}
		<div class="row"><button type="button" class="btn" data-size="small" onclick={edit}><Icon name="KeyRound" size={14} /> {secured.current ? 'Trocar ou remover a senha' : 'Criar uma senha'}</button></div>
	{/if}
	{#if problem.current !== undefined}
		<p class="small" role="alert" style="color: var(--danger)">{problem.current}</p>
	{/if}
	<p class="muted small">A conta fica só neste navegador. A senha é guardada embaralhada e serve contra curiosos: quem mexe nas ferramentas do navegador consegue passar por ela.</p>
</div>
