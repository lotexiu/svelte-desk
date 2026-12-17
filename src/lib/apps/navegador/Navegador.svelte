<script lang="ts">
	import { computed, IdUtils, signal, Tabs, TextField, ValueHistory } from '@lotexiu/typescript';
	import { fromReactive, track } from '@lotexiu/svelte';
	import type { Component } from 'svelte';
	import { HOME_ADDRESS, normalizeAddress, parseAddress } from '$atlas/apps/navegador/address';
	import Icon from '$lib/ui/Icon.svelte';
	import TabsView from '$lib/ui/Tabs.svelte';
	import TextFieldView from '$lib/ui/TextField.svelte';
	import ExternalPage from './pages/ExternalPage.svelte';
	import HomePage from './pages/HomePage.svelte';
	import InputsPage from './pages/InputsPage.svelte';
	import NotFoundPage from './pages/NotFoundPage.svelte';
	import SearchPage from './pages/SearchPage.svelte';
	import ShopPage from './pages/ShopPage.svelte';
	import TravelPage from './pages/TravelPage.svelte';

	type TPage = { readonly title: string; readonly view: Component<any> };
	type TTab = { readonly id: string; readonly history: ValueHistory<string> };

	const PAGES: Readonly<Record<string, TPage>> = {
		inicio: { title: 'Início', view: HomePage },
		busca: { title: 'Busca', view: SearchPage },
		loja: { title: 'Loja', view: ShopPage },
		entradas: { title: 'Entradas', view: InputsPage },
		viagem: { title: 'Viagem', view: TravelPage },
		externo: { title: 'Site externo', view: ExternalPage }
	};
	const MISSING_PAGE: TPage = { title: 'Não encontrado', view: NotFoundPage };
	const MAXIMUM_TABS = 5;

	const pageOf = (address: string) => PAGES[parseAddress(address).host] ?? MISSING_PAGE;

	function createTab(): TTab {
		const history = new ValueHistory<string>();
		history.add(HOME_ADDRESS);
		return { id: IdUtils.short(), history };
	}

	const tabs = signal<readonly TTab[]>([createTab()]);
	const activeTab = signal<string | undefined>(undefined);
	const strip = new Tabs<{ value: string; label: string }, string>({
		items: computed(() =>
			tabs().map((tab) => ({
				value: tab.id,
				label: pageOf(tab.history.current()?.value ?? HOME_ADDRESS).title
			}))
		),
		value: activeTab
	});
	const addressField = new TextField<unknown>({});

	const open = fromReactive(tabs);
	const selected = fromReactive(strip.selected);
	const typed = fromReactive(addressField.value);
	let reloads = $state(0);

	const tab = $derived(
		open.current.find((candidate) => candidate.id === selected.current) ?? open.current[0]
	);
	const address = $derived(track(() => tab.history.current()?.value ?? HOME_ADDRESS));
	const canGoBack = $derived(track(() => tab.history.index() > 0));
	const canGoForward = $derived(track(() => tab.history.canRedo()));
	const Page = $derived(pageOf(address.current).view);

	$effect(() => {
		addressField.input(address.current);
	});

	function go(next: string) {
		const target = normalizeAddress(next);
		if (target !== address.current) tab.history.add(target);
	}

	function openTab() {
		const created = createTab();
		tabs.set([...open.current, created]);
		activeTab.set(created.id);
	}

	function closeTab() {
		const position = open.current.indexOf(tab);
		const remaining = open.current.filter((candidate) => candidate !== tab);
		tabs.set(remaining);
		activeTab.set(remaining[Math.max(0, position - 1)].id);
	}

	function submitAddress(event: SubmitEvent) {
		event.preventDefault();
		go(typed.current);
	}
</script>

<div class="page">
	<TabsView control={strip} label="Abas do navegador">
		{#snippet children()}
			<div class="grid">
				<div class="row" style="flex-wrap: nowrap">
					<button
						type="button"
						class="btn"
						data-size="small"
						aria-label="Voltar"
						disabled={!canGoBack.current}
						onclick={() => tab.history.undo()}><Icon name="ArrowLeft" size={16} /></button
					>
					<button
						type="button"
						class="btn"
						data-size="small"
						aria-label="Avançar"
						disabled={!canGoForward.current}
						onclick={() => tab.history.redo()}><Icon name="ArrowRight" size={16} /></button
					>
					<button
						type="button"
						class="btn"
						data-size="small"
						aria-label="Recarregar"
						onclick={() => (reloads += 1)}><Icon name="RotateCw" size={16} /></button
					>
					<button
						type="button"
						class="btn"
						data-size="small"
						aria-label="Página inicial"
						onclick={() => go(HOME_ADDRESS)}><Icon name="House" size={16} /></button
					>
					<form class="grow" onsubmit={submitAddress}>
						<TextFieldView control={addressField} label="Endereço" />
					</form>
					<button
						type="button"
						class="btn"
						data-size="small"
						aria-label="Nova aba"
						disabled={open.current.length >= MAXIMUM_TABS}
						onclick={openTab}><Icon name="Plus" size={16} /></button
					>
					<button
						type="button"
						class="btn"
						data-size="small"
						aria-label="Fechar aba"
						disabled={open.current.length <= 1}
						onclick={closeTab}><Icon name="X" size={16} /></button
					>
				</div>
				{#key `${tab.id} ${address.current} ${reloads}`}
					<Page address={address.current} query={parseAddress(address.current).query} {go} />
				{/key}
			</div>
		{/snippet}
	</TabsView>
</div>
