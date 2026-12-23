<script lang="ts">
	import { dismissToast, toasts } from '@lotexiu/atlas/core/notifications';
	import { panelPosition } from '@lotexiu/atlas/core/panel';
	import { fromReactive } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';

	const shown = fromReactive(toasts);
	const position = fromReactive(panelPosition);
</script>

<div class="toasts" data-corner={position.current === 'top' ? 'bottom' : 'top'} data-side={position.current === 'right' ? 'left' : 'right'} role="status" aria-live="polite">
	{#each shown.current as toast (toast.id)}
		<div class="popup toast">
			<div class="row" style="flex-wrap: nowrap">
				<strong class="grow small">{toast.title}</strong>
				<button type="button" class="window-button" aria-label="Dispensar notificação" onclick={() => dismissToast(toast.id)}><Icon name="X" size={14} /></button>
			</div>
			<p class="small muted">{toast.body}</p>
		</div>
	{/each}
</div>
