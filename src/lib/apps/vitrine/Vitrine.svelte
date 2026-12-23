<script lang="ts">
	import { StringUtils } from '@lotexiu/typescript';
	import { openHelpTopic } from '@lotexiu/atlas/apps/help/state';
	import { appList } from '@lotexiu/atlas/apps/registry';
	import { openApp } from '@lotexiu/atlas/core/desk';
	import { CATEGORY_LABELS } from '@lotexiu/atlas/core/types';
	import type { TAppCategory, TAppDefinition } from '@lotexiu/atlas/core/types';
	import { generatedArtMarkup } from '@lotexiu/atlas/ui/generated-art';
	import { fromReactive } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';

	const ALL = 'todos';

	function matches(app: TAppDefinition, query: string): boolean {
		if (query === '') return true;
		const haystack = StringUtils.noAccent(`${app.title} ${app.summary} ${app.libraries.join(' ')} ${CATEGORY_LABELS[app.category]}`).toLowerCase();
		return StringUtils.noAccent(query).toLowerCase().split(' ').every((word) => haystack.includes(word));
	}

	let query = $state('');
	let category = $state<string>(ALL);
	const apps = fromReactive(appList);
	const entries = $derived([ALL, ...new Set(apps.current.map((app) => app.category))]);
	const visible = $derived(apps.current.filter((app) => app.id !== 'vitrine' && (category === ALL || app.category === category) && matches(app, query)));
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
	<div class="row">
		<label class="row grow" style="position: relative">
			<span style="position: absolute; left: 10px; color: var(--muted); display: inline-flex"><Icon name="Search" size={16} /></span>
			<input class="field" style="padding-left: 34px" type="search" placeholder="Buscar exemplos, bibliotecas, recursos…" bind:value={query} aria-label="Buscar exemplos" />
		</label>
		<div class="row" role="tablist" aria-label="Categorias">
			{#each entries as entry (entry)}
				<button role="tab" class="btn" data-size="small" aria-selected={category === entry} data-kind={category === entry ? 'primary' : undefined} onclick={() => (category = entry)}>
					{entry === ALL ? 'Todos' : CATEGORY_LABELS[entry as TAppCategory]}
				</button>
			{/each}
		</div>
	</div>
	{#if visible.length === 0}
		<div class="empty"><Icon name="LayoutGrid" size={28} /><p>Nada encontrado para “{query}”.</p></div>
	{:else}
		<div class="grid" style="grid-template-columns: repeat(auto-fill, minmax(230px, 1fr))">
			{#each visible as app (app.id)}
				<article class="card">
					<div>{@html generatedArtMarkup(app.id)}</div>
					<div class="row" style="gap: 8px">
						<Icon name={app.icon} size={18} />
						<h2 class="grow">{app.title}</h2>
					</div>
					<p class="muted small">{app.summary}</p>
					<div class="row" style="gap: 4px">
						<span class="badge">{CATEGORY_LABELS[app.category]}</span>
						{#each app.libraries.slice(0, 3) as library (library)}
							<span class="badge mono">{library}</span>
						{/each}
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
