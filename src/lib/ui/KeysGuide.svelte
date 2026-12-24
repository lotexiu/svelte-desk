<script lang="ts">
	import { onMount } from 'svelte';
	import { customBindings, restoreBindings } from '@lotexiu/atlas/core/key-bindings';
	import { keyProblem, keyQuery, recordingAction, shownKeyGroups, leaveKeysGuide } from '@lotexiu/atlas/shell/key-shortcuts';
	import { fromReactive } from '@lotexiu/svelte';
	import KeyRow from './KeyRow.svelte';

	let { focusSearch = false }: { focusSearch?: boolean } = $props();

	const groups = fromReactive(shownKeyGroups);
	const query = fromReactive(keyQuery);
	const recording = fromReactive(recordingAction);
	const problem = fromReactive(keyProblem);
	const bindings = fromReactive(customBindings);
	const changed = $derived(Object.keys(bindings.current).length > 0);
	let field: HTMLInputElement | undefined = $state();

	onMount(() => {
		if (focusSearch) field?.focus();
		return leaveKeysGuide;
	});
</script>

<div class="keys">
	<div class="keys-top">
		<input bind:this={field} class="field" type="search" aria-label="Procurar atalho" placeholder="Procurar por ação ou tecla" value={query.current} oninput={(event) => keyQuery.set(event.currentTarget.value)} />
		<button type="button" class="btn" disabled={!changed} onclick={() => restoreBindings()}>Restaurar padrões</button>
	</div>
	<p class="small keys-hint" role="status" data-problem={problem.current === undefined ? undefined : ''}>{problem.current ?? (recording.current === undefined ? 'Clique numa combinação com borda para trocar.' : 'Esc desiste, Backspace remove o atalho.')}</p>
	<div class="keys-scroll"><div class="keys-groups">
		{#each groups.current as group (group.title)}
			<section>
				<h3>{group.title}</h3>
				{#each group.rows as row (row.id)}
					<KeyRow {row} recording={recording.current === row.id} />
				{/each}
			</section>
		{:else}
			<p class="empty">Nenhum atalho encontrado.</p>
		{/each}
	</div></div>
</div>
