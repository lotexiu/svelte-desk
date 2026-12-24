<script lang="ts">
	import { openContextMenu } from '@lotexiu/atlas/core/context-menu';
	import { mountDesktopTarget } from '@lotexiu/atlas/shell/desktop-drop';
	import { openShortcut, surfaceActions } from '@lotexiu/atlas/shell/desktop-menus';
	import { iconCell, placedShortcuts, removeShortcuts, selectedShortcuts, shortcutInDirection } from '@lotexiu/atlas/core/shortcuts';
	import type { TDirection, TIconCell, TShortcut } from '@lotexiu/atlas/core/shortcuts';
	import { deskArea } from '@lotexiu/atlas/core/viewport';
	import { fromReactive } from '@lotexiu/svelte';
	import DesktopIcon from './DesktopIcon.svelte';

	type TSelectionBox = { readonly startX: number; readonly startY: number; readonly endX: number; readonly endY: number };

	const DIRECTIONS: Readonly<Record<string, TDirection>> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };

	function touches(box: TSelectionBox, shortcut: TShortcut, cell: TIconCell): boolean {
		const left = Math.min(box.startX, box.endX);
		const top = Math.min(box.startY, box.endY);
		const right = Math.max(box.startX, box.endX);
		const bottom = Math.max(box.startY, box.endY);
		return shortcut.x < right && shortcut.x + cell.width > left && shortcut.y < bottom && shortcut.y + cell.height > top;
	}

	const list = fromReactive(placedShortcuts);
	const area = fromReactive(deskArea);
	const selection = fromReactive(selectedShortcuts);
	const cell = fromReactive(iconCell);
	let surface: HTMLDivElement | undefined = $state();
	let renamingId: string | undefined = $state();
	let box: TSelectionBox | undefined = $state();
	let kept: readonly string[] = [];

	function localPoint(event: PointerEvent) {
		const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect();
		return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
	}

	function startSelection(event: PointerEvent) {
		if (event.button !== 0 || event.target !== event.currentTarget) return;
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
		const { x, y } = localPoint(event);
		kept = event.ctrlKey || event.metaKey || event.shiftKey ? [...selection.current] : [];
		selectedShortcuts.set(new Set(kept));
		box = { startX: x, startY: y, endX: x, endY: y };
	}

	function extendSelection(event: PointerEvent) {
		if (box === undefined) return;
		const { x, y } = localPoint(event);
		const next = { ...box, endX: x, endY: y };
		box = next;
		selectedShortcuts.set(new Set([...kept, ...list.current.filter((shortcut) => touches(next, shortcut, cell.current)).map((shortcut) => shortcut.id)]));
	}

	function focusShortcut(identifier: string) {
		surface?.querySelector<HTMLElement>(`[data-shortcut-id="${CSS.escape(identifier)}"]`)?.focus();
	}

	function openSelected() {
		list.current.filter((shortcut) => selectedShortcuts().has(shortcut.id)).forEach((shortcut) => openShortcut(shortcut));
	}

	function removeSelected() {
		const identifiers = selectedShortcuts();
		if (identifiers.size === 0) return;
		const next = list.current.find((shortcut) => !identifiers.has(shortcut.id));
		removeShortcuts(identifiers);
		requestAnimationFrame(() => (next === undefined ? surface?.focus() : focusShortcut(next.id)));
	}

	function pressKey(event: KeyboardEvent) {
		const owner = (event.target as HTMLElement).closest<HTMLElement>('[data-shortcut-id]');
		const identifier = owner?.dataset['shortcutId'];
		if (identifier !== undefined) {
			const direction = DIRECTIONS[event.key];
			if (direction !== undefined) {
				event.preventDefault();
				const target = shortcutInDirection(identifier, direction);
				if (target === undefined) return;
				selectedShortcuts.set(new Set(event.shiftKey ? [...selectedShortcuts(), target] : [target]));
				focusShortcut(target);
				return;
			}
			const shortcuts = list.current;
			const actions: Record<string, () => void> = {
				Enter: openSelected,
				F2: () => (renamingId = identifier),
				Home: () => shortcuts[0] !== undefined && focusShortcut(shortcuts[0].id),
				End: () => shortcuts.at(-1) !== undefined && focusShortcut(shortcuts.at(-1)!.id)
			};
			const action = actions[event.key];
			if (action !== undefined) {
				event.preventDefault();
				action();
				return;
			}
		}
		if (event.key === 'Delete') removeSelected();
		if (event.key === 'Escape') selectedShortcuts.set(new Set());
		if (event.key.toLowerCase() === 'a' && (event.ctrlKey || event.metaKey)) {
			event.preventDefault();
			selectedShortcuts.set(new Set(list.current.map((shortcut) => shortcut.id)));
		}
	}

	function openMenu(event: MouseEvent) {
		if (event.target === event.currentTarget) openContextMenu(event, surfaceActions((identifier) => (renamingId = identifier)));
	}
</script>

<div
	bind:this={surface}
	class="desk-surface"
	role="group"
	tabindex="-1"
	aria-label="Área de trabalho"
	style:left="{area.current.x}px"
	style:top="{area.current.y}px"
	style:width="{area.current.width}px"
	style:height="{area.current.height}px"
	onpointerdown={startSelection}
	onpointermove={extendSelection}
	onpointerup={() => (box = undefined)}
	onpointercancel={() => (box = undefined)}
	onkeydown={pressKey}
	oncontextmenu={openMenu}
	{@attach mountDesktopTarget}
>
	{#each list.current as shortcut (shortcut.id)}
		<DesktopIcon {shortcut} selection={selection.current} cell={cell.current} renaming={renamingId === shortcut.id} onrename={(identifier) => (renamingId = identifier)} />
	{/each}
	{#if box !== undefined}
		<div class="selection-box" style:left="{Math.min(box.startX, box.endX)}px" style:top="{Math.min(box.startY, box.endY)}px" style:width="{Math.abs(box.endX - box.startX)}px" style:height="{Math.abs(box.endY - box.startY)}px"></div>
	{/if}
</div>
