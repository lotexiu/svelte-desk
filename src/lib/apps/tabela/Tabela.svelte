<script lang="ts">
	import { COLUMNS, createTable, STATUS_TONES, textOfCell } from '@lotexiu/atlas/apps/tabela/state';
	import { fromReactive, track } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';
	import Pagination from '$lib/ui/Pagination.svelte';
	import Select from '$lib/ui/Select.svelte';

	const SORT_ICONS = { ascending: 'ArrowUp', descending: 'ArrowDown', none: 'ArrowUpDown' };

	const table = createTable();
	const query = fromReactive(table.query);
	const rows = fromReactive(table.rows);
	const marked = fromReactive(table.marked);
	const pageMark = fromReactive(table.pageMark);
	const summary = fromReactive(table.summary);
	const columns = $derived(track(() => COLUMNS.map((column) => ({ ...column, sorting: table.ariaSortOf(column.key) }))));
</script>

<div class="orders">
	<div class="row">
		<label class="search-field grow">
			<Icon name="Search" size={14} />
			<input class="field" type="search" placeholder="Cliente, UF, situação ou data" aria-label="Buscar pedidos" value={query.current} oninput={(event) => table.search(event.currentTarget.value)} />
		</label>
		<div style="width: 150px"><Select control={table.pageSizes} label="Pedidos por página" /></div>
	</div>
	<div class="row" role="status">
		<span class="grow small"><strong>{summary.current.count}</strong> {summary.current.isSelection ? 'marcados' : 'pedidos'}, somando <strong>{summary.current.total}</strong></span>
		{#if summary.current.isSelection}<button type="button" class="btn" data-size="small" onclick={() => table.marked.clear()}><Icon name="X" size={14} /> Desmarcar</button>{/if}
		<button type="button" class="btn" data-size="small" disabled={summary.current.count === 0} onclick={table.download}><Icon name="Download" size={14} /> Baixar CSV</button>
	</div>
	<div class="orders-scroll">
		<table>
			<thead>
				<tr>
					<th class="orders-mark"><input type="checkbox" aria-label="Marcar a página inteira" checked={pageMark.current === 'all'} indeterminate={pageMark.current === 'some'} onchange={table.togglePage} /></th>
					{#each columns.current as column (column.key)}
						<th aria-sort={column.sorting} data-alignment={column.alignment}>
							<button type="button" onclick={() => table.sortBy(column.key)}>{column.label} <span style="display: inline-flex" style:opacity={column.sorting === 'none' ? 0.35 : 1}><Icon name={SORT_ICONS[column.sorting]} size={13} /></span></button>
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each rows.current as order (order.id)}
					{@const isMarked = marked.current.includes(order.id)}
					<tr data-marked={isMarked} onclick={() => table.marked.toggle(order.id)}>
						<td class="orders-mark"><input type="checkbox" aria-label={`Marcar pedido ${order.id}`} checked={isMarked} onclick={(event) => event.stopPropagation()} onchange={() => table.marked.toggle(order.id)} /></td>
						{#each COLUMNS as { key, alignment } (key)}
							<td data-alignment={alignment}>{#if key === 'status'}<span class="badge" data-tone={STATUS_TONES[order.status]}>{order.status}</span>{:else}{textOfCell(order, key)}{/if}</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
		{#if rows.current.length === 0}<p class="empty">Nenhum pedido combina com “{query.current}”.</p>{/if}
	</div>
	<Pagination control={table.pages} label="Páginas de pedidos" />
</div>
