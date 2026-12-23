<script lang="ts">
	import type { TManagedWindow } from '@lotexiu/typescript';
	import { openContextMenu } from '@lotexiu/atlas/core/context-menu';
	import { desk, moveToWorkspace, workspaceOf, WORKSPACES } from '@lotexiu/atlas/core/desk';
	import type { TAppWindowData } from '@lotexiu/atlas/core/types';
	import { track } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';

	let { managed, active, showLabel }: { managed: TManagedWindow<TAppWindowData>; active: boolean; showLabel: boolean } = $props();

	const windowState = $derived(track(() => managed.frame.state()));

	function openMenu(event: MouseEvent) {
		openContextMenu(event, [
			{ label: 'Minimizar', run: () => managed.frame.minimize() },
			{
				label: 'Maximizar / restaurar',
				run: () => {
					desk.focus(managed.id);
					managed.frame.toggleMaximize();
				}
			},
			...WORKSPACES.filter((workspace) => workspace !== workspaceOf(managed.id)).map((workspace) => ({ label: `Mover para a área ${workspace}`, run: () => moveToWorkspace(managed.id, workspace) })),
			{ label: 'Fechar', run: () => desk.close(managed.id) }
		]);
	}
</script>

<button type="button" class="task" title={managed.data.app.title} data-active={active ? '' : undefined} data-minimized={windowState.current === 'minimized' ? '' : undefined} onclick={() => desk.toggle(managed.id)} oncontextmenu={openMenu}>
	<Icon name={managed.data.app.icon} size={16} />
	{#if showLabel}
		<span>{managed.data.app.title}</span>
	{/if}
</button>
