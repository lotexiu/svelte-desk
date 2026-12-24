<script lang="ts">
	import { StringUtils } from '@lotexiu/typescript';
	import { currentHelpTopic } from '@lotexiu/atlas/apps/help/state';
	import { HELP_BY_ID, HELP_TOPICS } from '$lib/framework';
	import { APP_BY_ID } from '@lotexiu/atlas/apps/registry';
	import { openApp } from '@lotexiu/atlas/core/desk';
	import { fromReactive } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';
	import KeysGuide from '$lib/ui/KeysGuide.svelte';

	const topicIdentifier = fromReactive(currentHelpTopic);
	let query = $state('');
	let history = $state<readonly string[]>([]);

	const topic = $derived(HELP_BY_ID.get(topicIdentifier.current) ?? HELP_TOPICS[0]);
	const visible = $derived.by(() => {
		const normalized = StringUtils.noAccent(query).toLowerCase();
		return HELP_TOPICS.filter((entry) => normalized === '' || StringUtils.noAccent(`${entry.title} ${entry.summary} ${entry.sections.flatMap((section) => section.paragraphs).join(' ')}`).toLowerCase().includes(normalized));
	});
	const groups = $derived([...new Set(visible.map((entry) => entry.group))]);
	const demo = $derived(topic.demo === undefined ? undefined : APP_BY_ID.get(topic.demo));

	const titleOf = (identifier: string) => HELP_BY_ID.get(identifier)?.title ?? identifier;

	function go(identifier: string) {
		history = [...history, topicIdentifier.current];
		currentHelpTopic.set(identifier);
	}

	function back() {
		const previous = history.at(-1);
		if (previous === undefined) return;
		history = history.slice(0, -1);
		currentHelpTopic.set(previous);
	}
</script>

<div style="display: grid; grid-template-columns: minmax(170px, 230px) 1fr; height: 100%">
	<aside style="border-right: var(--border-width) solid var(--outline); overflow: auto; padding: var(--gap)">
		<label class="row" style="position: relative; margin-bottom: var(--gap)">
			<span style="position: absolute; left: 10px; color: var(--muted); display: inline-flex"><Icon name="Search" size={14} /></span>
			<input class="field" style="padding-left: 30px" type="search" placeholder="Buscar na ajuda" bind:value={query} aria-label="Buscar na ajuda" />
		</label>
		{#each groups as group (group)}
			<div style="margin-bottom: var(--gap)">
				<h3>{group}</h3>
				{#each visible.filter((entry) => entry.group === group) as entry (entry.id)}
					<button class="tab" style="display: block; width: 100%; text-align: left; border-bottom: 0" style:color={entry.id === topic.id ? 'var(--text)' : 'var(--muted)'} style:border-left="2px solid {entry.id === topic.id ? 'var(--accent)' : 'transparent'}" onclick={() => go(entry.id)}>{entry.title}</button>
				{/each}
			</div>
		{/each}
		{#if visible.length === 0}
			<p class="muted small">Nenhum assunto encontrado.</p>
		{/if}
	</aside>
	<article class="page" style="overflow: auto">
		<div class="row">
			<button class="btn" data-icon aria-label="Voltar" disabled={history.length === 0} onclick={back}><Icon name="ArrowLeft" size={14} /></button>
			<h1 class="grow">{topic.title}</h1>
			{#if demo !== undefined}
				<button class="btn" data-kind="primary" onclick={() => openApp(demo)}>Abrir exemplo</button>
			{/if}
		</div>
		<p class="muted">{topic.summary}</p>
		{#if topic.panel === 'keys'}
			<KeysGuide />
		{/if}
		{#each topic.sections as section, position (position)}
			<section class="grid" style="gap: 8px">
				{#if section.heading}
					<h2>{section.heading}</h2>
				{/if}
				{#each section.paragraphs as paragraph (paragraph)}
					<p>{paragraph}</p>
				{/each}
				{#if section.code}
					<pre class="code">{section.code}</pre>
				{/if}
			</section>
		{/each}
		<div class="row">
			<span class="muted small">Veja também:</span>
			{#each topic.related as identifier (identifier)}
				<button class="help-link" onclick={() => go(identifier)}>{titleOf(identifier)}</button>
			{/each}
		</div>
	</article>
</div>
