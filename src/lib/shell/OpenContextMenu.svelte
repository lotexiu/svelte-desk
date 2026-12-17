<script lang="ts">
	import { Menu } from '@lotexiu/typescript';
	import { closeContextMenu, contextMenu } from '$atlas/core/context-menu';
	import type { TContextMenuState } from '$atlas/core/context-menu';
	import { bindLayer, track, outsidePointer, part } from '$lib/reactive.svelte';
	import MenuEntry from '$lib/ui/MenuEntry.svelte';

	const EDGE_GAP = 8;

	let { menuState }: { menuState: TContextMenuState } = $props();

	let root: HTMLElement | null = $state(null);
	let position = $state({ x: 0, y: 0 });

	const control = $derived(
		new Menu<unknown, string>({
			items: menuState.actions.map((action, index) => ({ value: String(index), label: action.label, disabled: action.disabled ?? false })),
			onAction: (key) => menuState.actions[Number(key)]?.run()
		})
	);
	const entries = $derived(track(() => control.collection.entries()));
	const open = $derived(track(() => control.value()));

	$effect(() => {
		const current = control;
		current.show();
		return current.value.subscribe((isOpen) => {
			if (!isOpen && contextMenu() === menuState) closeContextMenu();
		});
	});

	$effect(() => {
		if (!open.current || root === null) return;
		const bounds = root.getBoundingClientRect();
		position = {
			x: Math.max(EDGE_GAP, Math.min(menuState.x, window.innerWidth - bounds.width - EDGE_GAP)),
			y: Math.max(EDGE_GAP, Math.min(menuState.y, window.innerHeight - bounds.height - EDGE_GAP))
		};
		root.focus();
	});

	outsidePointer(() => [root], () => control.interactOutside(), () => true);
	bindLayer(() => control, () => open.current);
</script>

<div bind:this={root} class="popup" tabindex="-1" role="menu" style:left="{position.x}px" style:top="{position.y}px" onkeydown={control.keydown} oncontextmenu={(event) => event.preventDefault()} {@attach part(control, 'menu')}>
	{#each entries.current as entry (entry.key)}
		<MenuEntry {control} itemKey={entry.key} label={entry.label} />
	{/each}
</div>
