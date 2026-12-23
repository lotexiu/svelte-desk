<script lang="ts">
	import { WORKSPACES } from '@lotexiu/atlas/core/desk';
	import { overviewDialog } from '@lotexiu/atlas/shell/overview';
	import Dialog from '$lib/ui/Dialog.svelte';
	import OverviewArea from './OverviewArea.svelte';
</script>

<Dialog control={overviewDialog} title="Visão geral das janelas" description="Clique para ir até a janela; o botão direito abre as ações dela." width="min(880px, 92vw)">
	{#snippet actions()}
		<div class="overview-areas" style="width: 100%">
			{#each WORKSPACES as workspace (workspace)}
				<OverviewArea {workspace} />
			{/each}
		</div>
	{/snippet}
</Dialog>
