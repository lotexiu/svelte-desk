<script lang="ts">
	import { APP_BY_ID } from '$atlas/apps/registry';
	import { openContextMenu } from '$atlas/core/context-menu';
	import { openApp } from '$atlas/core/desk';
	import { lockScreen } from '$atlas/core/lock';
	import { shortcutDialog } from '$atlas/core/shortcut-dialog';
	import { arrangeShortcuts, ICON_CELL, placedShortcuts, removeShortcuts, restoreDefaultShortcuts, selectedShortcuts } from '$atlas/core/shortcuts';
	import type { TShortcut } from '$atlas/core/shortcuts';
	import { deskArea } from '$atlas/core/viewport';
	import { fromReactive } from '@lotexiu/svelte';
	import DesktopIcon from './DesktopIcon.svelte';

	type TSelectionBox = { readonly startX: number; readonly startY: number; readonly endX: number; readonly endY: number };

	function touches(box: TSelectionBox, shortcut: TShortcut): boolean {
		const left = Math.min(box.startX, box.endX);
		const top = Math.min(box.startY, box.endY);
		const right = Math.max(box.startX, box.endX);
		const bottom = Math.max(box.startY, box.endY);
		return shortcut.x < right && shortcut.x + ICON_CELL.width > left && shortcut.y < bottom && shortcut.y + ICON_CELL.height > top;
	}

	function openById(appIdentifier: string) {
		const app = APP_BY_ID.get(appIdentifier);
		if (app !== undefined) openApp(app);
	}

	const list = fromReactive(placedShortcuts);
	const area = fromReactive(deskArea);
	const selection = fromReactive(selectedShortcuts);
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
		selectedShortcuts.set(new Set([...kept, ...list.current.filter((shortcut) => touches(next, shortcut)).map((shortcut) => shortcut.id)]));
	}

	function pressKey(event: KeyboardEvent) {
		if (event.key === 'Delete' && selection.current.size > 0) removeShortcuts(selection.current);
	}

	function openMenu(event: MouseEvent) {
		if (event.target !== event.currentTarget) return;
		openContextMenu(event, [
			{ label: 'Novo atalho…', run: () => shortcutDialog.show() },
			{ label: 'Organizar atalhos', run: () => arrangeShortcuts(deskArea()) },
			{ label: 'Restaurar atalhos padrão', run: restoreDefaultShortcuts },
			{ label: 'Papel de parede', run: () => openById('papel-de-parede') },
			{ label: 'Temas', run: () => openById('temas') },
			{ label: 'Configurar painel', run: () => openById('configuracoes') },
			{ label: 'Bloquear tela', run: lockScreen }
		]);
	}
</script>

<div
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
>
	{#each list.current as shortcut (shortcut.id)}
		<DesktopIcon {shortcut} selection={selection.current} />
	{/each}
	{#if box !== undefined}
		<div class="selection-box" style:left="{Math.min(box.startX, box.endX)}px" style:top="{Math.min(box.startY, box.endY)}px" style:width="{Math.abs(box.endX - box.startX)}px" style:height="{Math.abs(box.endY - box.startY)}px"></div>
	{/if}
</div>
