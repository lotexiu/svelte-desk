<script lang="ts">
	import { untrack } from 'svelte';
	import { fromReactive } from '@lotexiu/svelte';
	import { HELP_TOPICS } from '$lib/framework';
	import { opensInside } from '@lotexiu/atlas/apps/navegador/address';
	import type { TPageProps } from '@lotexiu/atlas/apps/navegador/pages/types';
	import type { TFoundPage } from '@lotexiu/atlas/apps/navegador/providers';
	import { createSearch, keepPicture } from '@lotexiu/atlas/apps/navegador/search';
	import Icon from '$lib/ui/Icon.svelte';
	import Tabs from '$lib/ui/Tabs.svelte';

	const CHIPS_SHOWN = 4;

	let { address, go }: TPageProps = $props();

	const search = untrack(() => createSearch(address, go, HELP_TOPICS));
	const { section, provider, outside } = search;
	const here = fromReactive(search.here);
	const status = fromReactive(search.found.status);
	const found = fromReactive(search.found.data);
	const pages = $derived(found.current ?? []);
	const summary = $derived(section === 'mesa' ? `${here.current.length} resultados nesta mesa para “${search.query}”` : `${provider ?? 'Bing'} · “${search.query}”`);

	$effect(() => search.start());

	function follow(event: MouseEvent, page: TFoundPage) {
		if (!opensInside(page.address)) return;
		event.preventDefault();
		go(page.address);
	}
</script>

<div class="browser-search" data-section={section}>
	<Tabs control={search.sections} label="Onde buscar" />
	<div class="browser-search-line">
		<span class="muted small">{summary}</span>
		{#if section === 'web'}
			{#each here.current.slice(0, CHIPS_SHOWN) as result (result.id)}
				<button type="button" class="btn browser-search-chip" data-size="small" title={result.summary} onclick={result.open}><Icon name={result.icon} size={14} /> <span>{result.title}</span></button>
			{/each}
		{/if}
		{#if section !== 'mesa'}
			<a class="btn" data-size="small" href={outside} target="_blank" rel="noopener noreferrer"><Icon name="ExternalLink" size={14} /> Abrir em outra aba</a>
		{/if}
	</div>
	{#if section === 'web'}
		<iframe class="browser-frame" src={outside} title={`Bing: ${search.query}`} sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer"></iframe>
	{:else if section === 'mesa'}
		{#each here.current as result (result.id)}
			<article class="browser-result">
				<Icon name={result.icon} size={22} />
				<div>
					<button type="button" class="help-link" onclick={result.open}>{result.title}</button>
					<p class="muted small">{result.summary}</p>
				</div>
			</article>
		{:else}
			<p class="empty">Nenhum app ou assunto da ajuda combina com “{search.query}”.</p>
		{/each}
	{:else if status.current === 'failed'}
		<div class="card" role="alert">
			<p class="small">O serviço {provider} não respondeu. Pode ser a conexão ou o limite de buscas por minuto.</p>
			<div class="row"><button type="button" class="btn" onclick={() => search.found.reload()}><Icon name="RotateCw" size={16} /> Tentar de novo</button></div>
		</div>
	{:else if status.current !== 'ready'}
		<p class="muted small" role="status">Buscando em {provider}…</p>
	{:else if pages.length === 0}
		<p class="empty">{provider} não achou nada para “{search.query}”.</p>
	{:else if section === 'imagens'}
		<div class="browser-gallery">
			{#each pages as page (page.address)}
				<figure>
					<a class="help-link" href={page.address} target="_blank" rel="noopener noreferrer" onclick={(event) => follow(event, page)}><img src={page.picture} alt={page.title} loading="lazy" referrerpolicy="no-referrer" /></a>
					<figcaption><span class="small" title={page.title}>{page.title}</span><span class="muted small" title={page.summary}>{page.summary} · {page.detail}</span></figcaption>
					<button type="button" class="btn" data-size="small" onclick={() => void keepPicture(page)}><Icon name="Download" size={14} /> Guardar</button>
				</figure>
			{/each}
		</div>
	{:else}
		{#each pages as page (page.address)}
			<article class="browser-result">
				{#if page.picture !== undefined}<img src={page.picture} alt="" loading="lazy" referrerpolicy="no-referrer" />{/if}
				<div>
					<a class="help-link" href={page.address} target="_blank" rel="noopener noreferrer" onclick={(event) => follow(event, page)}>{page.title}</a>
					<p class="small">{page.summary}</p>
					{#if page.detail !== undefined}<span class="muted small">{page.detail}</span>{/if}
				</div>
			</article>
		{/each}
	{/if}
</div>
