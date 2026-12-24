<script lang="ts">
	import { untrack } from 'svelte';
	import { menuPosition } from '@lotexiu/atlas/core/context-menu';
	import type { TContextMenu, TContextMenuState } from '@lotexiu/atlas/core/context-menu';
	import { track, part, portal } from '@lotexiu/svelte';
	import MenuEntry from '$lib/ui/MenuEntry.svelte';
	import ContextMenuLevel from './ContextMenuLevel.svelte';

	let { menu, menuState }: { menu: TContextMenu; menuState: TContextMenuState } = $props();

	const control = untrack(() => menu);
	const isRoot = control.parent === undefined;

	let root: HTMLElement | null = $state(null);
	let position = $state({ x: 0, y: 0 });
	const entries = $derived(track(() => control.collection.entries()));
	const open = $derived(track(() => control.value()));
	const submenu = $derived(track(() => control.openSubmenu()));

	$effect(() => {
		if (!open.current || root === null) return;
		position = menuPosition(control, menuState, root);
		if (isRoot) root.focus();
	});
</script>

<div bind:this={root} class="popup" tabindex="-1" role="menu" style:left="{position.x}px" style:top="{position.y}px" onkeydown={isRoot ? control.keydown : undefined} oncontextmenu={(event) => event.preventDefault()} {@attach portal()} {@attach part(control, 'menu')}>
	{#each entries.current as entry (entry.key)}
		<MenuEntry {control} itemKey={entry.key} label={entry.label} separated={entry.item.separated} />
	{/each}
</div>
{#if submenu.current !== undefined}
	{#key submenu.current}
		<ContextMenuLevel menu={submenu.current} {menuState} />
	{/key}
{/if}
