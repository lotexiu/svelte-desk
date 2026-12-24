<script lang="ts">
	import { entryActions } from '@lotexiu/atlas/apps/arquivos/menus';
	import { openEntry } from '@lotexiu/atlas/apps/arquivos/open';
	import { clipboard, renaming, select, selection, startEntryDrag } from '@lotexiu/atlas/apps/arquivos/state';
	import { openContextMenu } from '@lotexiu/atlas/core/context-menu';
	import { sizeLabel } from '@lotexiu/atlas/system/files/tree';
	import type { TEntry } from '@lotexiu/atlas/system/files/types';
	import { track } from '@lotexiu/svelte';
	import FileThumb from '$lib/ui/FileThumb.svelte';
	import { dropFolder } from './drop-folder';
	import RenameEntry from './RenameEntry.svelte';

	const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

	let { entry }: { entry: TEntry } = $props();

	const selected = $derived(track(() => selection().has(entry.id)));
	const editing = $derived(track(() => renaming() === entry.id));
	const held = $derived(track(() => clipboard()?.cut === true && clipboard()!.ids.includes(entry.id)));

	function choose(event: MouseEvent) {
		event.stopPropagation();
		select(entry.id, event.ctrlKey || event.metaKey);
	}
</script>

<div
	role="option"
	tabindex="0"
	class="files-entry"
	data-entry-id={entry.id}
	data-held={held.current ? '' : undefined}
	aria-selected={selected.current}
	title={entry.name}
	draggable={!editing.current}
	ondragstart={(event) => startEntryDrag(event, entry)}
	onclick={choose}
	ondblclick={() => openEntry(entry.id)}
	oncontextmenu={(event) => openContextMenu(event, entryActions(entry))}
	{@attach dropFolder(entry.kind === 'folder' ? entry.id : undefined)}
>
	<FileThumb {entry} />
	{#if editing.current}
		<RenameEntry name={entry.name} />
	{:else}
		<span class="files-name">{entry.name}</span>
	{/if}
	<span class="files-detail">{entry.kind === 'folder' ? '—' : sizeLabel(entry.size)}</span>
	<span class="files-detail">{dateFormat.format(entry.modified)}</span>
</div>
