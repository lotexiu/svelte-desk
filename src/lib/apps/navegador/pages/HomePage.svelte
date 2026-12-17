<script lang="ts">
	import { TextField } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import { searchAddress } from '$atlas/apps/navegador/address';
	import type { TPageProps } from '$atlas/apps/navegador/pages/types';
	import Icon from '$lib/ui/Icon.svelte';
	import TextFieldView from '$lib/ui/TextField.svelte';

	const SITES = [
		{
			address: 'atlas://loja',
			title: 'Loja Fictícia',
			summary: 'Checkout com CPF, CNPJ, telefone, CEP e UF do @lotexiu/br.',
			icon: 'ShoppingBag'
		},
		{
			address: 'atlas://entradas',
			title: 'Visor de entradas',
			summary: 'Teclado e mouse como estado reativo.',
			icon: 'Keyboard'
		},
		{
			address: 'atlas://viagem',
			title: 'Horários de viagem',
			summary: 'Contas com PlainTime e Duration.',
			icon: 'Plane'
		},
		{
			address: 'https://www.youtube.com',
			title: 'YouTube',
			summary: 'Vídeos e playlists de verdade, carregados só quando você pedir.',
			icon: 'SquarePlay'
		}
	];

	let { go }: TPageProps = $props();

	const search = new TextField<unknown>({});
	const text = fromReactive(search.value);

	function submitSearch(event: SubmitEvent) {
		event.preventDefault();
		if (text.current.trim() !== '') go(searchAddress(text.current.trim()));
	}
</script>

<div class="grid">
	<h2>Internet de mentira</h2>
	<form class="row" style="flex-wrap: nowrap" onsubmit={submitSearch}>
		<TextFieldView control={search} label="Buscar na mesa" placeholder="Buscar apps e ajuda…" />
		<button type="submit" class="btn" data-kind="primary"
			><Icon name="Search" size={16} /> Buscar</button
		>
	</form>
	<div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(200px, 1fr))">
		{#each SITES as site (site.address)}
			<div class="card">
				<h3 class="row"><Icon name={site.icon} size={18} /> {site.title}</h3>
				<p class="muted small">{site.summary}</p>
				<button type="button" class="btn" data-size="small" onclick={() => go(site.address)}
					>Visitar</button
				>
			</div>
		{/each}
	</div>
</div>
