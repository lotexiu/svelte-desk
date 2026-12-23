<script lang="ts">
	import { StringUtils } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import { HELP_TOPICS } from '$lib/framework';
	import type { TPageProps } from '@lotexiu/atlas/apps/navegador/pages/types';
	import { appList } from '@lotexiu/atlas/apps/registry';
	import { openApp } from '@lotexiu/atlas/core/desk';
	import Icon from '$lib/ui/Icon.svelte';

	let { query }: TPageProps = $props();

	const simplify = (text: string) => StringUtils.noAccent(text).toLocaleLowerCase();

	const applications = fromReactive(appList);
	const wanted = $derived(simplify(query));
	const matches = (...texts: readonly string[]) => simplify(texts.join(' ')).includes(wanted);
	const apps = $derived(
		applications.current.filter((app) => matches(app.title, app.summary, ...app.libraries))
	);
	const topics = $derived(HELP_TOPICS.filter((topic) => matches(topic.title, topic.summary)));
</script>

<div class="grid">
	<p class="muted small">{apps.length + topics.length} resultados para “{query}”</p>
	{#each apps as app (app.id)}
		<div class="card">
			<div class="row">
				<Icon name={app.icon} size={18} />
				<strong class="grow">{app.title}</strong>
				<button type="button" class="btn" data-size="small" onclick={() => openApp(app)}
					>Abrir app</button
				>
			</div>
			<p class="muted small">{app.summary}</p>
		</div>
	{/each}
	{#each topics as topic (topic.id)}
		<div class="card">
			<strong>Ajuda: {topic.title}</strong>
			<p class="muted small">{topic.summary}</p>
		</div>
	{/each}
</div>
