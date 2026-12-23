<script lang="ts">
	import type { TManagedWindow } from '@lotexiu/typescript';
	import { openContextMenu } from '@lotexiu/atlas/core/context-menu';
	import { windowDesk } from '@lotexiu/atlas/core/desk';
	import { windowActions } from '@lotexiu/atlas/shell/actions';
	import { connectTaskElement } from '@lotexiu/atlas/shell/task-element';
	import type { TAppWindowData } from '@lotexiu/atlas/core/types';
	import { track } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';

	let { managed, active, showLabel }: { managed: TManagedWindow<TAppWindowData>; active: boolean; showLabel: boolean } = $props();

	const windowState = $derived(track(() => managed.frame.state()));

	function openMenu(event: MouseEvent) {
		openContextMenu(event, windowActions(managed));
	}
</script>

<button type="button" class="task" title={managed.data.app.title} data-active={active ? '' : undefined} data-minimized={windowState.current === 'minimized' ? '' : undefined} onclick={() => windowDesk.toggle(managed.id)} oncontextmenu={openMenu} {@attach (element) => connectTaskElement(element, managed)}>
	<Icon name={managed.data.app.icon} size={16} />
	{#if showLabel}
		<span>{managed.data.app.title}</span>
	{/if}
</button>
