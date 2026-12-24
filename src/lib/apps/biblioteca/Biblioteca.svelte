<script lang="ts">
	import { createLibraryPage, currentPart } from '@lotexiu/atlas/apps/biblioteca/state';
	import { openApp } from '@lotexiu/atlas/core/desk';
	import { fromReactive } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';
	import CodeEditor from '../criador/CodeEditor.svelte';

	const page = createLibraryPage();
	const query = fromReactive(page.query);
	const groups = fromReactive(page.groups);
	const currentPartInfo = fromReactive(page.part);
	const usedBy = fromReactive(page.usedBy);
	const code = fromReactive(page.code);
	const segments = fromReactive(page.segments);
	const lines = fromReactive(page.lines);
	const running = fromReactive(page.running);
	const edited = fromReactive(page.isEdited);
	const part = $derived(currentPartInfo.current);

	const reveal = (root: HTMLElement) => page.start(root);
</script>

<div class="library" {@attach reveal}>
	<aside class="library-list">
		<label class="search-field">
			<Icon name="Search" size={14} />
			<input class="field" type="search" placeholder="Buscar parte" aria-label="Buscar parte da biblioteca" value={query.current} oninput={(event) => page.query.set(event.currentTarget.value)} />
		</label>
		{#each groups.current as group (group.name)}
			<section aria-label={group.name}>
				<h3>{group.name}</h3>
				{#each group.parts as entry (entry.name)}
					<button type="button" class="tab mono" aria-current={entry.name === part.name} title={entry.summary} onclick={() => currentPart.set(entry.name)}>{entry.name}</button>
				{/each}
			</section>
		{:else}
			<p class="muted small">Nenhuma parte com esse nome.</p>
		{/each}
	</aside>
	{#key part.name}
		<article class="page library-part">
			<div class="row">
				<h1 class="mono">{part.name}</h1>
				<span class="badge mono">{part.package}</span>
				<span class="badge">{part.group}</span>
			</div>
			<p>{part.summary}</p>
			<div class="row">
				<span class="muted small">Onde ver em uso:</span>
				{#if part.usedByDesk}<span class="badge">a própria mesa</span>{/if}
				{#each usedBy.current as app (app.id)}
					<button type="button" class="btn" data-size="small" onclick={() => openApp(app)}><Icon name={app.icon} size={14} /> {app.title}</button>
				{/each}
				{#if !part.usedByDesk && usedBy.current.length === 0}<span class="muted small">só no exemplo abaixo</span>{/if}
			</div>
			{#if part.hasExample}
				<div class="library-example" role="group" aria-label="Exemplo" onkeydown={page.keydown}>
					<div class="row">
						<h2 class="grow">Exemplo</h2>
						{#if edited.current}<button type="button" class="btn" data-size="small" onclick={page.restore}><Icon name="Undo2" size={14} /> Voltar ao original</button>{/if}
						{#if running.current}
							<button type="button" class="btn" data-size="small" onclick={page.stop}><Icon name="Square" size={14} /> Parar</button>
						{:else}
							<button type="button" class="btn" data-kind="primary" data-size="small" title="Ctrl + Enter" onclick={page.run}><Icon name="Play" size={14} /> Rodar</button>
						{/if}
					</div>
					<CodeEditor label="Código do exemplo" value={code.current} segments={segments.current} onchange={page.edit} />
					<pre class="code library-output" role="log" aria-label="Resultado do exemplo">{#each lines.current as line, index (index)}<div data-kind={line.kind}>{line.text}</div>{/each}</pre>
				</div>
			{:else}
				<p class="muted small">Esta parte precisa da tela para fazer sentido. Abra um dos apps acima para vê-la funcionando.</p>
			{/if}
		</article>
	{/key}
</div>
