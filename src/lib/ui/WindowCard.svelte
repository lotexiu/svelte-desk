<script lang="ts">
	import { openContextMenu } from '@lotexiu/atlas/core/context-menu';
	import type { TDeskWindow } from '@lotexiu/atlas/core/desk';
	import { windowActions } from '@lotexiu/atlas/shell/actions';
	import { track } from '@lotexiu/svelte';
	import Icon from './Icon.svelte';

	let { managed, chosen = false, choose }: { managed: TDeskWindow; chosen?: boolean; choose: () => void } = $props();

	const windowState = $derived(track(() => managed.frame.state()));
</script>

<button
	type="button"
	class="window-card"
	title={managed.data.app.title}
	data-chosen={chosen ? '' : undefined}
	data-minimized={windowState.current === 'minimized' ? '' : undefined}
	onclick={choose}
	oncontextmenu={(event) => openContextMenu(event, windowActions(managed))}
>
	<Icon name={managed.data.app.icon} size={32} />
	<span>{managed.data.app.title}</span>
</button>
