<script lang="ts">
	import { TextField } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import { searchAddress } from '@lotexiu/atlas/apps/navegador/address';
	import type { TPageProps } from '@lotexiu/atlas/apps/navegador/pages/types';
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

<div class="browser-home">
	<h2 class="browser-home-title">Para onde vamos?</h2>
	<form class="browser-home-search" onsubmit={submitSearch}>
		<Icon name="Search" size={16} />
		<TextFieldView control={search} label="Buscar na web" placeholder="Pesquisar na web, imagens, código e nesta mesa…" />
	</form>
	<div class="browser-home-tiles">
		{#each SITES as site (site.address)}
			<button type="button" class="card browser-home-tile" title={site.address} onclick={() => go(site.address)}>
				<span class="browser-home-icon"><Icon name={site.icon} size={20} /></span>
				<b>{site.title}</b>
				<span class="muted small">{site.summary}</span>
			</button>
		{/each}
	</div>
</div>
