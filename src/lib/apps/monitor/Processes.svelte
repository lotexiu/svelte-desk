<script lang="ts">
	import { fromReactive, track } from '@lotexiu/svelte';
	import { desk } from '$atlas/core/desk';

	const windows = fromReactive(desk.windows);

	const rows = $derived(
		windows.current
			.map((managed) => ({ managed, state: track(() => managed.frame.state()) }))
			.sort((left, right) =>
				left.managed.data.app.title.localeCompare(right.managed.data.app.title)
			)
	);
</script>

<div class="page">
	<p class="muted small">
		No Svelte não existe re-renderização de componente: o que muda é só o trecho do DOM que lê cada
		signal. Por isso aqui a tabela mostra o estado de cada janela e quantas libs o app usa, em vez
		de contar renders.
	</p>
	<div class="card" style="overflow: auto">
		<table style="width: 100%; border-collapse: collapse; font-size: 12px">
			<thead
				><tr class="muted" style="text-align: left"
					><th>Janela</th><th>Estado</th><th>Categoria</th><th>Libs</th></tr
				></thead
			>
			<tbody>
				{#each rows as row (row.managed.id)}
					<tr>
						<td><strong>{row.managed.data.app.title}</strong></td>
						<td class="mono">{row.state.current}</td>
						<td class="small muted">{row.managed.data.app.category}</td>
						<td class="small muted">{row.managed.data.app.libraries.length}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>
