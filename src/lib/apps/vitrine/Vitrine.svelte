<script lang="ts">
	import { openLibraryPart } from '@lotexiu/atlas/apps/biblioteca/state';
	import { openHelpTopic } from '@lotexiu/atlas/apps/help/state';
	import { createVitrineFilter } from '@lotexiu/atlas/apps/vitrine/filter';
	import { openApp } from '@lotexiu/atlas/core/desk';
	import { CATEGORY_LABELS } from '@lotexiu/atlas/core/types';
	import { generatedArtMarkup } from '@lotexiu/atlas/ui/generated-art';
	import { fromReactive } from '@lotexiu/svelte';
	import Combobox from '$lib/ui/Combobox.svelte';
	import Icon from '$lib/ui/Icon.svelte';

	const filter = createVitrineFilter();
	const query = fromReactive(filter.query);
	const category = fromReactive(filter.category);
	const part = fromReactive(filter.part);
	const partSummary = fromReactive(filter.partSummary);
	const categories = fromReactive(filter.categories);
	const cards = fromReactive(filter.cards);
	const chosen = $derived(part.current);
</script>

<div class="page">
	<div class="row">
		<div class="grow">
			<div class="row" style="gap: 10px">
				<h1>Atlas</h1>
				<span class="badge" data-tone="warning" title="Compilada no monorepo, com o estado mais recente das bibliotecas (workspace:*), antes de irem para o npm">versão dev</span>
			</div>
			<p class="muted">Exemplos vivos de tudo o que as bibliotecas @lotexiu fazem. Abra, mexa, leia o código e a explicação.</p>
		</div>
		<button class="btn" onclick={() => openHelpTopic('inicio')}>Como usar</button>
	</div>
	<div class="vitrine-filter">
		<label class="search-field">
			<Icon name="Search" size={14} />
			<input class="field" type="search" placeholder="Buscar exemplos, bibliotecas, recursos…" value={query.current} oninput={(event) => filter.query.set(event.currentTarget.value)} aria-label="Buscar exemplos" />
		</label>
		<Combobox control={filter.picker} label="Filtrar por parte da biblioteca" />
	</div>
	<div class="row" role="group" aria-label="Categorias">
		{#each categories.current as entry (entry.value)}
			<button class="btn" data-size="small" aria-pressed={category.current === entry.value} data-kind={category.current === entry.value ? 'primary' : undefined} onclick={() => filter.category.set(entry.value)}>{entry.label}</button>
		{/each}
	</div>
	{#if chosen !== undefined}
		<div class="card" role="status"><div class="row">
			<span class="grow"><strong class="mono">{chosen}</strong> <span class="muted small">{partSummary.current}</span></span>
			<button class="btn" data-size="small" onclick={() => openLibraryPart(chosen)}><Icon name="BookOpen" size={14} /> Ver na Biblioteca</button>
			<button class="btn" data-size="small" onclick={() => filter.choosePart(chosen)}><Icon name="X" size={14} /> Tirar filtro</button>
		</div></div>
	{/if}
	{#if cards.current.length === 0}
		<div class="empty"><Icon name="LayoutGrid" size={28} /><p>Nenhum exemplo combina com esses filtros.</p><button class="btn" onclick={filter.clear}>Limpar filtros</button></div>
	{:else}
		<div class="grid" style="grid-template-columns: repeat(auto-fill, minmax(230px, 1fr))">
			{#each cards.current as { app, badges, hidden } (app.id)}
				<article class="card">
					<div>{@html generatedArtMarkup(app.id)}</div>
					<div class="row" style="gap: 8px">
						<Icon name={app.icon} size={18} />
						<h2 class="grow">{app.title}</h2>
					</div>
					<p class="muted small">{app.summary}</p>
					<div class="row" style="gap: 4px">
						<span class="badge">{CATEGORY_LABELS[app.category]}</span>
						{#each badges as library (library)}
							<button type="button" class="badge mono" aria-pressed={library === chosen} title={`Mostrar só o que usa ${library}`} onclick={() => filter.choosePart(library)}>{library}</button>
						{/each}
						{#if hidden.length > 0}<button type="button" class="badge" aria-label={`Mostrar mais ${hidden.length} partes usadas por ${app.title}`} title={hidden.join(', ')} onclick={() => filter.expand(app.id)}>+{hidden.length}</button>{/if}
					</div>
					<div class="row">
						<button class="btn" data-kind="primary" data-size="small" onclick={() => openApp(app)}>Abrir</button>
						<button class="btn" data-size="small" onclick={() => openHelpTopic(app.helpTopic)}>Aprender</button>
					</div>
				</article>
			{/each}
		</div>
	{/if}
</div>
