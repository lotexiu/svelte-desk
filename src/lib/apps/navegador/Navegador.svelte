<script lang="ts">
	import { computed, IdUtils, signal, Tabs, TextField, ValueHistory } from '@lotexiu/typescript';
	import { fromReactive, part, track } from '@lotexiu/svelte';
	import type { Component } from 'svelte';
	import { HOME_ADDRESS, normalizeAddress, parseAddress } from '@lotexiu/atlas/apps/navegador/address';
	import Icon from '$lib/ui/Icon.svelte';
	import TextFieldView from '$lib/ui/TextField.svelte';
	import BrowserTab from './BrowserTab.svelte';
	import ExternalPage from './pages/ExternalPage.svelte';
	import HomePage from './pages/HomePage.svelte';
	import InputsPage from './pages/InputsPage.svelte';
	import NotFoundPage from './pages/NotFoundPage.svelte';
	import SearchPage from './pages/SearchPage.svelte';
	import ShopPage from './pages/ShopPage.svelte';
	import TravelPage from './pages/TravelPage.svelte';

	type TPage = { readonly title: string; readonly icon: string; readonly view: Component<any> };
	type TTab = { readonly id: string; readonly history: ValueHistory<string> };

	const PAGES: Readonly<Record<string, TPage>> = {
		inicio: { title: 'Nova aba', icon: 'House', view: HomePage },
		busca: { title: 'Busca', icon: 'Search', view: SearchPage },
		loja: { title: 'Loja Fictícia', icon: 'ShoppingBag', view: ShopPage },
		entradas: { title: 'Visor de entradas', icon: 'Keyboard', view: InputsPage },
		viagem: { title: 'Horários de viagem', icon: 'Plane', view: TravelPage },
		externo: { title: 'Site externo', icon: 'Globe', view: ExternalPage }
	};
	const MISSING_PAGE: TPage = { title: 'Não encontrado', icon: 'CircleHelp', view: NotFoundPage };
	const MAXIMUM_TABS = 8;

	const pageOf = (address: string) => PAGES[parseAddress(address).host] ?? MISSING_PAGE;
	const addressOf = (tab: TTab) => tab.history.current()?.value ?? HOME_ADDRESS;

	function createTab(): TTab {
		const history = new ValueHistory<string>();
		history.add(HOME_ADDRESS);
		return { id: IdUtils.short(), history };
	}

	const tabs = signal<readonly TTab[]>([createTab()]);
	const activeTab = signal<string | undefined>(undefined);
	const strip = new Tabs<{ value: string; label: string }, string>({
		items: computed(() => tabs().map((tab) => ({ value: tab.id, label: pageOf(addressOf(tab)).title }))),
		value: activeTab
	});
	const addressField = new TextField<unknown>({});

	const open = fromReactive(tabs);
	const selected = fromReactive(strip.selected);
	const typed = fromReactive(addressField.value);
	const titles = $derived(track(() => open.current.map((tab) => pageOf(addressOf(tab)))));
	let reloads = $state(0);

	const tab = $derived(open.current.find((candidate) => candidate.id === selected.current) ?? open.current[0]);
	const address = $derived(track(() => addressOf(tab)));
	const canGoBack = $derived(track(() => tab.history.index() > 0));
	const canGoForward = $derived(track(() => tab.history.canRedo()));
	const Page = $derived(pageOf(address.current).view);
	const secure = $derived(address.current.startsWith('https://') || address.current.startsWith('atlas://'));

	$effect(() => {
		addressField.input(address.current);
	});

	function go(next: string) {
		const target = normalizeAddress(next);
		if (target !== address.current) tab.history.add(target);
	}

	function openTab() {
		if (open.current.length >= MAXIMUM_TABS) return;
		const created = createTab();
		tabs.set([...open.current, created]);
		activeTab.set(created.id);
	}

	function closeTab(closing: TTab) {
		if (open.current.length <= 1) return;
		const position = open.current.indexOf(closing);
		const remaining = open.current.filter((candidate) => candidate !== closing);
		tabs.set(remaining);
		if (closing === tab) activeTab.set(remaining[Math.max(0, position - 1)].id);
	}

	function pressShortcut(event: KeyboardEvent) {
		if (!event.ctrlKey) return;
		if (event.key === 't') openTab();
		else if (event.key === 'w') closeTab(tab);
		else return;
		event.preventDefault();
	}

	function submitAddress(event: SubmitEvent) {
		event.preventDefault();
		go(typed.current);
	}
</script>

<div class="browser" role="presentation" onkeydown={pressShortcut}>
	<div class="browser-strip">
		<div
			class="browser-tabs"
			role="tablist"
			tabindex="-1"
			aria-label="Abas do navegador"
			onkeydown={strip.keydown}
			{@attach part(strip, 'list')}
		>
			{#each open.current as candidate, index (candidate.id)}
				<BrowserTab
					control={strip}
					tabKey={candidate.id}
					title={titles.current[index]?.title ?? ''}
					icon={titles.current[index]?.icon ?? 'House'}
					closable={open.current.length > 1}
					onclose={() => closeTab(candidate)}
				/>
			{/each}
		</div>
		<button
			type="button"
			class="btn browser-new-tab"
			data-icon
			data-size="small"
			aria-label="Nova aba"
			title="Nova aba (Ctrl+T)"
			disabled={open.current.length >= MAXIMUM_TABS}
			onclick={openTab}><Icon name="Plus" size={16} /></button
		>
	</div>
	<div class="browser-toolbar">
		<button
			type="button"
			class="btn"
			data-icon
			data-size="small"
			aria-label="Voltar"
			disabled={!canGoBack.current}
			onclick={() => tab.history.undo()}><Icon name="ArrowLeft" size={16} /></button
		>
		<button
			type="button"
			class="btn"
			data-icon
			data-size="small"
			aria-label="Avançar"
			disabled={!canGoForward.current}
			onclick={() => tab.history.redo()}><Icon name="ArrowRight" size={16} /></button
		>
		<button
			type="button"
			class="btn"
			data-icon
			data-size="small"
			aria-label="Recarregar"
			onclick={() => (reloads += 1)}><Icon name="RotateCw" size={16} /></button
		>
		<form class="browser-omnibox" onsubmit={submitAddress}>
			<Icon name={secure ? 'Lock' : 'Globe'} size={14} />
			<TextFieldView control={addressField} label="Endereço" placeholder="Pesquise ou digite um endereço" />
		</form>
		<button
			type="button"
			class="btn"
			data-icon
			data-size="small"
			aria-label="Página inicial"
			onclick={() => go(HOME_ADDRESS)}><Icon name="House" size={16} /></button
		>
	</div>
	<div class="browser-viewport" {@attach part(strip, 'panel', tab.id)}>
		<div class="page">
			{#key `${tab.id} ${address.current} ${reloads}`}
				<Page address={address.current} query={parseAddress(address.current).query} {go} />
			{/key}
		</div>
	</div>
</div>
