<script lang="ts">
	import { folderActions, handleExplorerKey } from '@lotexiu/atlas/apps/arquivos/menus';
	import { breadcrumbs, goTo, location, places, selection, shownEntries, showAsList, trashedCount, usedBytes } from '@lotexiu/atlas/apps/arquivos/state';
	import { openContextMenu } from '@lotexiu/atlas/core/context-menu';
	import { sizeLabel, TRASH } from '@lotexiu/atlas/system/files/tree';
	import { fromReactive } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';
	import { dropFolder } from './drop-folder';
	import Entry from './Entry.svelte';
	import FilesToolbar from './FilesToolbar.svelte';

	const shown = fromReactive(shownEntries);
	const crumbs = fromReactive(breadcrumbs);
	const placeList = fromReactive(places);
	const used = fromReactive(usedBytes);
	const chosen = fromReactive(selection);
	const asList = fromReactive(showAsList);
	const here = fromReactive(location);
	const trashed = fromReactive(trashedCount);
</script>

<div class="files">
	<nav class="files-places" aria-label="Lugares">
		{#each placeList.current as place (place.id)}
			<button type="button" class="files-place" aria-current={here.current === place.id ? 'page' : undefined} onclick={() => goTo(place.id)} {@attach dropFolder(place.id)}>
				<Icon name={place.icon} size={18} /><span>{place.name}</span>
				{#if place.id === TRASH && trashed.current > 0}
					<span class="badge">{trashed.current}</span>
				{/if}
			</button>
		{/each}
		<span class="files-space small muted">{sizeLabel(used.current)} usados neste navegador</span>
	</nav>
	<div class="files-main">
		<FilesToolbar />
		<div class="files-crumbs">
			{#each crumbs.current as place, position (place.id)}
				<span>
					{#if position > 0}<span class="muted">/</span>{/if}
					<button type="button" onclick={() => goTo(place.id)} {@attach dropFolder(place.id)}>{place.name}</button>
				</span>
			{/each}
		</div>
		<div data-window-keys class="files-list" role="listbox" aria-label="Arquivos" aria-multiselectable="true" tabindex="0" data-layout={asList.current ? 'list' : 'grid'} onclick={() => selection.set(new Set())} onkeydown={(event) => handleExplorerKey(event, event.currentTarget)} oncontextmenu={(event) => openContextMenu(event, folderActions())} {@attach dropFolder(here.current)}>
			{#each shown.current as entry (entry.id)}
				<Entry {entry} />
			{:else}
				<p class="empty">{here.current === TRASH ? 'A lixeira está vazia.' : 'Nada aqui. Arraste arquivos do computador para esta janela.'}</p>
			{/each}
		</div>
		<div class="files-status">
			<span>{shown.current.length === 1 ? '1 item' : `${shown.current.length} itens`}</span>
			{#if chosen.current.size > 0}
				<span>{chosen.current.size === 1 ? '1 selecionado' : `${chosen.current.size} selecionados`}</span>
			{/if}
		</div>
	</div>
</div>
