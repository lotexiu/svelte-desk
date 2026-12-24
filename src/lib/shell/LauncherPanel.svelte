<script lang="ts">
	import { handleLauncherKey, launcherActive, launcherIndex, launcherQuery, launcherResults, runLauncherResult, searchLauncher } from '@lotexiu/atlas/shell/launcher';
	import { fromReactive } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';

	const LIST_ID = 'launcher-list';

	const query = fromReactive(launcherQuery);
	const results = fromReactive(launcherResults);
	const active = fromReactive(launcherActive);

	let list: HTMLDivElement | null = $state(null);

	$effect(() => {
		list?.children[active.current]?.scrollIntoView({ block: 'nearest' });
	});

	function focusOnMount(element: HTMLElement) {
		queueMicrotask(() => element.focus());
	}
</script>

<div class="launcher">
	<input
		{@attach focusOnMount}
		class="field"
		role="combobox"
		aria-expanded="true"
		aria-controls={LIST_ID}
		aria-activedescendant={active.current < 0 ? undefined : `${LIST_ID}-${active.current}`}
		aria-label="Procurar em tudo"
		placeholder="Aplicativos, arquivos, temas, ações ou uma conta"
		value={query.current}
		oninput={(event) => searchLauncher(event.currentTarget.value)}
		onkeydown={handleLauncherKey}
	/>
	<div bind:this={list} class="launcher-list" id={LIST_ID} role="listbox" aria-label="Resultados">
		{#each results.current as result, position (result.id)}
			<div tabindex="-1" id="{LIST_ID}-{position}" role="option" class="launcher-item" aria-selected={position === active.current} onpointermove={() => launcherIndex.set(position)} onclick={() => runLauncherResult(result)}>
				<Icon name={result.icon} size={20} />
				<span><strong>{result.title}</strong><span class="muted small">{result.detail}</span></span>
				<span class="badge">{result.kind}</span>
			</div>
		{:else}
			<p class="empty">Nada encontrado.</p>
		{/each}
	</div>
</div>
