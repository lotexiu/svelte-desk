<script lang="ts">
	import { untrack } from 'svelte';
	import { Menu } from '@lotexiu/typescript';
	import { closeContextMenu, contextMenu, contextMenuPosition } from '@lotexiu/atlas/core/context-menu';
	import type { TContextMenuState } from '@lotexiu/atlas/core/context-menu';
	import { layer, track, outsidePointer, part, portal } from '@lotexiu/svelte';
	import MenuEntry from '$lib/ui/MenuEntry.svelte';

	let { menuState }: { menuState: TContextMenuState } = $props();

	const opened = untrack(() => menuState);

	let root: HTMLElement | null = $state(null);
	let position = $state({ x: 0, y: 0 });

	const control = new Menu<unknown, string>({
		items: opened.actions.map((action, index) => ({ value: String(index), label: action.label, disabled: action.disabled ?? false })),
		onAction: (key) => opened.actions[Number(key)]?.run()
	});
	const entries = $derived(track(() => control.collection.entries()));
	const open = $derived(track(() => control.value()));

	$effect(() => {
		control.show();
		return control.value.subscribe((isOpen) => {
			if (!isOpen && contextMenu() === opened) closeContextMenu();
		});
	});

	$effect(() => {
		if (!open.current || root === null) return;
		position = contextMenuPosition(opened, root.getBoundingClientRect());
		root.focus();
	});
</script>

<div bind:this={root} class="popup" tabindex="-1" role="menu" style:left="{position.x}px" style:top="{position.y}px" onkeydown={control.keydown} oncontextmenu={(event) => event.preventDefault()} {@attach portal()} {@attach outsidePointer(() => control.interactOutside())} {@attach layer(control, control.value)} {@attach part(control, 'menu')}>
	{#each entries.current as entry (entry.key)}
		<MenuEntry {control} itemKey={entry.key} label={entry.label} />
	{/each}
</div>
