<script lang="ts">
	import { windowDesk } from '@lotexiu/atlas/core/desk';
	import { chooseFromOverview, openWorkspaceFromOverview } from '@lotexiu/atlas/shell/overview';
	import { fromReactive, track } from '@lotexiu/svelte';
	import WindowCard from '$lib/ui/WindowCard.svelte';

	let { workspace }: { workspace: string } = $props();

	const windows = $derived(track(() => windowDesk.windowsIn(workspace)));
	const currentWorkspace = fromReactive(windowDesk.workspace);
	const active = fromReactive(windowDesk.active);
</script>

<section aria-label="Área {workspace}">
	<button type="button" class="btn" data-size="small" data-kind={currentWorkspace.current === workspace ? 'primary' : undefined} onclick={() => openWorkspaceFromOverview(workspace)}>Área {workspace}</button>
	<div class="overview-windows">
		{#each windows.current as managed (managed.id)}
			<WindowCard {managed} chosen={managed.id === active.current?.id} choose={() => chooseFromOverview(managed.id)} />
		{:else}
			<span class="muted small">Nenhuma janela.</span>
		{/each}
	</div>
</section>
