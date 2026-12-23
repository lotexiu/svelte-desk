<script lang="ts">
	import { Drag, writable } from '@lotexiu/typescript';
	import { APP_BY_ID } from '@lotexiu/atlas/apps/registry';
	import { openContextMenu } from '@lotexiu/atlas/core/context-menu';
	import { openApp } from '@lotexiu/atlas/core/desk';
	import { moveShortcuts, placedShortcuts, removeShortcuts, renameShortcut, selectedShortcuts, settleShortcuts } from '@lotexiu/atlas/core/shortcuts';
	import type { TIconCell, TShortcut } from '@lotexiu/atlas/core/shortcuts';
	import { deskArea } from '@lotexiu/atlas/core/viewport';
	import { part, drag as dragAttachment } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';

	const ICON_GAP = 6;

	let { shortcut, selection, cell, renaming = false, onrename }: { shortcut: TShortcut; selection: ReadonlySet<string>; cell: TIconCell; renaming?: boolean; onrename: (identifier: string | undefined) => void } = $props();

	let button: HTMLButtonElement | null = $state(null);
	let field: HTMLInputElement | null = $state(null);
	let renameFinished = false;

	const selected = $derived(selection.has(shortcut.id));
	const iconName = $derived((shortcut.appId === undefined ? undefined : APP_BY_ID.get(shortcut.appId)?.icon) ?? 'ExternalLink');
	const shortcutIdentifier = $derived(shortcut.id);
	const drag = $derived.by(() => {
		const identifier = shortcutIdentifier;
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
		if (field === null) return;
		renameFinished = false;
		field.focus();
		field.select();
	});

	function open() {
		if (shortcut.url !== undefined) {
			window.open(shortcut.url, '_blank', 'noopener,noreferrer');
			return;
		}
		const app = shortcut.appId === undefined ? undefined : APP_BY_ID.get(shortcut.appId);
		if (app !== undefined) openApp(app);
	}

	function takeFocus(event: FocusEvent) {
		if ((event.currentTarget as HTMLElement).matches(':focus-visible') && !selectedShortcuts().has(shortcut.id)) selectedShortcuts.set(new Set([shortcut.id]));
	}

	function select(event: PointerEvent) {
		if (event.ctrlKey || event.metaKey || event.shiftKey) selectedShortcuts.set(new Set(selected ? [...selection].filter((candidate) => candidate !== shortcut.id) : [...selection, shortcut.id]));
		else if (!selected) selectedShortcuts.set(new Set([shortcut.id]));
	}

	function settle() {
		settleShortcuts(selectedShortcuts().has(shortcut.id) ? selectedShortcuts() : new Set([shortcut.id]), deskArea());
	}

	function finishRename(keep: boolean, refocus = false) {
		if (renameFinished) return;
		renameFinished = true;
		const typed = field?.value;
		if (keep && typed !== undefined) renameShortcut(shortcut.id, typed);
		if (refocus) button?.focus({ preventScroll: true });
		onrename(undefined);
	}

	function renameKey(event: KeyboardEvent) {
		event.stopPropagation();
		if (event.key !== 'Enter' && event.key !== 'Escape') return;
		event.preventDefault();
		finishRename(event.key === 'Enter', true);
	}

	function openMenu(event: MouseEvent) {
		const targets = selected ? selection : new Set([shortcut.id]);
		openContextMenu(event, [
			{ label: 'Abrir', run: open },
			{ label: 'Renomear', run: () => onrename(shortcut.id), disabled: targets.size > 1 },
			{ label: targets.size > 1 ? `Remover ${targets.size} atalhos` : 'Remover atalho', run: () => removeShortcuts(targets) }
		]);
	}
</script>

<button
	bind:this={button}
	type="button"
	class="desk-icon"
	data-selected={selected ? '' : undefined}
	data-shortcut-id={shortcut.id}
	aria-pressed={selected}
	style:translate="{shortcut.x}px {shortcut.y}px"
	style:width="{cell.width}px"
	style:height="{cell.height - ICON_GAP}px"
	title="{shortcut.label} — duplo clique ou Enter para abrir, F2 renomeia"
	onfocus={takeFocus}
	onpointerdown={select}
	onpointerup={settle}
	ondblclick={open}
	onclick={(event) => event.detail === 0 && !renaming && open()}
	oncontextmenu={openMenu}
	{@attach dragAttachment(drag)}
	{@attach part(drag, 'root')}
>
	<Icon name={iconName} size={cell.glyph} />
	{#if renaming}
		<input
			bind:this={field}
			class="desk-icon-rename"
			aria-label="Novo nome do atalho"
			value={shortcut.label}
			onpointerdown={(event) => event.stopPropagation()}
			onclick={(event) => event.stopPropagation()}
			onkeydown={renameKey}
			onblur={() => finishRename(true)}
		/>
	{:else}
		<span>{shortcut.label}</span>
	{/if}
</button>
