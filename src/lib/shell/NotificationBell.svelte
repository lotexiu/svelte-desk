<script lang="ts">
	import { Popover, Switch } from '@lotexiu/typescript';
	import { clearNotifications, doNotDisturb, markNotificationsRead, notificationHistory, unreadNotifications } from '@lotexiu/atlas/core/notifications';
	import type { TPanelPosition } from '@lotexiu/atlas/core/panel';
	import { fromReactive, track } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';
	import Popup from '$lib/ui/Popover.svelte';
	import SwitchView from '$lib/ui/Switch.svelte';

	const PLACEMENTS = { bottom: 'top-end', top: 'bottom-end', left: 'right-end', right: 'left-end' } as const;

	const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });

	let { position }: { position: TPanelPosition } = $props();

	const history = fromReactive(notificationHistory);
	const unread = fromReactive(unreadNotifications);
	const silent = fromReactive(doNotDisturb);
	const silence = new Switch({ value: doNotDisturb });
	const control = $derived(new Popover({ placement: PLACEMENTS[position], offset: 10 }));
	const open = $derived(track(() => control.value()));

	$effect(() => {
		if (open.current && history.current.length > 0) markNotificationsRead();
	});
</script>

<Popup {control} triggerName="Notificações" triggerClass="btn notification-bell">
	{#snippet triggerLabel()}
		<span style="display: inline-flex; align-items: center">
			<Icon name={silent.current ? 'BellOff' : 'Bell'} />
			{#if unread.current > 0}
				<span class="badge">{unread.current}</span>
			{/if}
		</span>
	{/snippet}
	<div class="notification-history">
		<div class="row"><span class="small grow">Não perturbe</span><SwitchView control={silence} label="Não perturbe" /></div>
		{#if history.current.length === 0}
			<p class="muted small">Nenhuma notificação.</p>
		{/if}
		{#each history.current as notification (notification.id)}
			<div class="card">
				<div class="row">
					<strong class="grow small">{notification.title}</strong>
					<span class="muted small">{timeFormat.format(notification.time)}</span>
				</div>
				<p class="small muted">{notification.body}</p>
			</div>
		{/each}
		{#if history.current.length > 0}
			<button type="button" class="btn" data-size="small" onclick={clearNotifications}>Limpar</button>
		{/if}
	</div>
</Popup>
