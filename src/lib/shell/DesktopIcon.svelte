<script lang="ts">
	import { PointerUtils } from '@lotexiu/dom';
	import { Drag, writable } from '@lotexiu/typescript';
	import { APP_BY_ID } from '$atlas/apps/registry';
	import { openContextMenu } from '$atlas/core/context-menu';
	import { openApp } from '$atlas/core/desk';
	import { ICON_CELL, moveShortcuts, placedShortcuts, removeShortcuts, selectedShortcuts, settleShortcuts } from '$atlas/core/shortcuts';
	import type { TShortcut } from '$atlas/core/shortcuts';
	import { deskArea } from '$atlas/core/viewport';
	import { part } from '$lib/reactive.svelte';
	import Icon from '$lib/ui/Icon.svelte';

	const ICON_GAP = 6;

	let { shortcut, selection }: { shortcut: TShortcut; selection: ReadonlySet<string> } = $props();

	let button: HTMLElement | null = $state(null);

	const selected = $derived(selection.has(shortcut.id));
	const iconName = $derived((shortcut.appId === undefined ? undefined : APP_BY_ID.get(shortcut.appId)?.icon) ?? 'ExternalLink');
	const drag = $derived.by(() => {
		const identifier = shortcut.id;
		const position = writable(
			() => {
				const current = placedShortcuts().find((candidate) => candidate.id === identifier);
				return { x: current?.x ?? 0, y: current?.y ?? 0 };
			},
			(next) => {
				const current = placedShortcuts().find((candidate) => candidate.id === identifier);
				if (current === undefined) return;
				const moving = selectedShortcuts().has(identifier) ? selectedShortcuts() : new Set([identifier]);
				moveShortcuts(moving, next.x - current.x, next.y - current.y, deskArea());
			}
		);
		return new Drag({ value: position });
	});

	$effect(() => {
		if (button === null) return;
		return PointerUtils.drag(button, drag, {});
	});

	function open() {
		if (shortcut.url !== undefined) {
			window.open(shortcut.url, '_blank', 'noopener,noreferrer');
			return;
		}
		const app = shortcut.appId === undefined ? undefined : APP_BY_ID.get(shortcut.appId);
		if (app !== undefined) openApp(app);
	}

	function select(event: PointerEvent) {
		if (event.ctrlKey || event.metaKey || event.shiftKey) selectedShortcuts.set(new Set(selected ? [...selection].filter((candidate) => candidate !== shortcut.id) : [...selection, shortcut.id]));
		else if (!selected) selectedShortcuts.set(new Set([shortcut.id]));
	}

	function settle() {
		settleShortcuts(selectedShortcuts().has(shortcut.id) ? selectedShortcuts() : new Set([shortcut.id]), deskArea());
	}

	function openMenu(event: MouseEvent) {
		const targets = selected ? selection : new Set([shortcut.id]);
		openContextMenu(event, [
			{ label: 'Abrir', run: open },
			{ label: targets.size > 1 ? `Remover ${targets.size} atalhos` : 'Remover atalho', run: () => removeShortcuts(targets) }
		]);
	}
</script>

<button
	bind:this={button}
	type="button"
	class="desk-icon"
	data-selected={selected ? '' : undefined}
	aria-pressed={selected}
	style:translate="{shortcut.x}px {shortcut.y}px"
	style:width="{ICON_CELL.width}px"
	style:height="{ICON_CELL.height - ICON_GAP}px"
	title="{shortcut.label} — duplo clique para abrir"
	onkeydown={(event) => drag.keydown(event)}
	onpointerdown={select}
	onpointerup={settle}
	ondblclick={open}
	onclick={(event) => event.detail === 0 && open()}
	oncontextmenu={openMenu}
	{@attach part(drag, 'root')}
>
	<Icon name={iconName} size={30} />
	<span>{shortcut.label}</span>
</button>
