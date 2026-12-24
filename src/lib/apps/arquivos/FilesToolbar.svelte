<script lang="ts">
	import { canGoBack, canGoForward, clearTrash, goBack, goForward, goUp, inTrash, location, newFolderHere, receiveFiles, search, showAsList, SORT_KEYS, SORT_LABELS, sortKey, trashedCount } from '@lotexiu/atlas/apps/arquivos/state';
	import { ROOT, TRASH } from '@lotexiu/atlas/system/files/tree';
	import { fromReactive } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';

	const back = fromReactive(canGoBack);
	const forward = fromReactive(canGoForward);
	const here = fromReactive(location);
	const trash = fromReactive(inTrash);
	const trashed = fromReactive(trashedCount);
	const asList = fromReactive(showAsList);
	const order = fromReactive(sortKey);
	const query = fromReactive(search);

	let picker: HTMLInputElement | null = $state(null);

	const position = $derived(Math.max(0, SORT_KEYS.findIndex((key) => key === order.current)));
	const layoutLabel = $derived(asList.current ? 'Ver em ícones' : 'Ver em lista');

	function receive(event: Event & { currentTarget: HTMLInputElement }) {
		void receiveFiles(event.currentTarget.files ?? []);
		event.currentTarget.value = '';
	}
</script>

<div class="files-toolbar">
	<button type="button" class="btn" data-size="small" data-icon aria-label="Voltar" title="Voltar" disabled={!back.current} onclick={goBack}><Icon name="ArrowLeft" /></button>
	<button type="button" class="btn" data-size="small" data-icon aria-label="Avançar" title="Avançar" disabled={!forward.current} onclick={goForward}><Icon name="ArrowRight" /></button>
	<button type="button" class="btn" data-size="small" data-icon aria-label="Pasta acima" title="Pasta acima" disabled={here.current === ROOT || here.current === TRASH} onclick={goUp}><Icon name="ArrowUp" /></button>
	{#if trash.current}
		<button type="button" class="btn" data-size="small" data-kind="danger" disabled={trashed.current === 0} onclick={() => clearTrash()}><Icon name="Trash2" size={14} /> Esvaziar</button>
	{:else}
		<button type="button" class="btn" data-size="small" data-icon aria-label="Nova pasta" title="Nova pasta" onclick={() => newFolderHere()}><Icon name="FolderPlus" /></button>
		<button type="button" class="btn" data-size="small" data-icon aria-label="Trazer do computador" title="Trazer do computador" onclick={() => picker?.click()}><Icon name="Upload" /></button>
	{/if}
	<input bind:this={picker} type="file" multiple hidden onchange={receive} />
	<button type="button" class="btn" data-size="small" title="Mudar a ordem" onclick={() => sortKey.set(SORT_KEYS[(position + 1) % SORT_KEYS.length])}><Icon name="Rows3" size={14} /> {SORT_LABELS[SORT_KEYS[position]]}</button>
	<button type="button" class="btn" data-size="small" data-icon aria-label={layoutLabel} title={layoutLabel} onclick={() => showAsList.set(!asList.current)}><Icon name={asList.current ? 'LayoutGrid' : 'List'} /></button>
	<input class="field" type="search" aria-label="Procurar arquivos" placeholder="Procurar" value={query.current} oninput={(event) => search.set(event.currentTarget.value)} />
</div>
