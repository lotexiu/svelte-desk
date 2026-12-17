<script lang="ts">
	import { Menu, Pagination, Tabs } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import MenuView from '$lib/ui/Menu.svelte';
	import PaginationView from '$lib/ui/Pagination.svelte';
	import PartsInspector from '$lib/ui/PartsInspector.svelte';
	import Showcase from '$lib/ui/Showcase.svelte';
	import TabsView from '$lib/ui/Tabs.svelte';

	const TOTAL_ITEMS = 237;
	const PAGE_SIZE = 10;

	let lastAction = $state('nenhuma');
	const sections = new Tabs<unknown, string>({ items: [{ value: 'summary', label: 'Resumo' }, { value: 'details', label: 'Detalhes' }, { value: 'history', label: 'Histórico' }] });
	const actions = new Menu<unknown, string>({
		items: [{ value: 'copy', label: 'Copiar' }, { value: 'paste', label: 'Colar' }, { value: 'delete', label: 'Excluir', disabled: true }, { value: 'rename', label: 'Renomear' }],
		onAction: (action) => (lastAction = action)
	});
	const pages = new Pagination({ total: TOTAL_ITEMS, pageSize: PAGE_SIZE, siblings: 1, boundaries: 1 });
	const page = fromReactive(pages.value);
	const selected = fromReactive(sections.selected);
	const range = $derived.by(() => {
		void page.current;
		return `${pages.start() + 1} a ${Math.min(pages.end(), TOTAL_ITEMS)}`;
	});
</script>

<div class="grid">
	<Showcase title="Tabs" summary="Setas movem entre abas; o painel ligado à aba selecionada recebe aria-labelledby.">
		<TabsView control={sections} label="Seções">
			{#snippet children(key)}
				<p class="muted">Conteúdo da aba <span class="mono">{key}</span>.</p>
			{/snippet}
		</TabsView>
		{#snippet inspector()}
			<PartsInspector title="aba: {selected.current}" value={sections.value} parts={{ list: sections.parts.list }} />
		{/snippet}
	</Showcase>
	<Showcase title="Menu" summary="Itens desabilitados são pulados pelo teclado. Última ação:">
		<div><MenuView control={actions} label="Ações" /></div>
		<span class="badge">{lastAction}</span>
		{#snippet inspector()}
			<PartsInspector title="última ação: {lastAction}" value={actions.value} parts={{ trigger: actions.parts.trigger, menu: actions.parts.menu }} />
		{/snippet}
	</Showcase>
	<Showcase title="Pagination" summary="{TOTAL_ITEMS} itens em páginas de {PAGE_SIZE}; as reticências aparecem sozinhas.">
		<PaginationView control={pages} label="Páginas" />
		<span class="small muted">itens {range}</span>
		{#snippet inspector()}
			<PartsInspector title="página {page.current}" value={pages.value} parts={{ next: pages.parts.next, previous: pages.parts.previous }} />
		{/snippet}
	</Showcase>
</div>
