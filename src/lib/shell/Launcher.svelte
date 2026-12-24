<script lang="ts">
	import { launcherDialog } from '@lotexiu/atlas/shell/launcher';
	import Dialog from '$lib/ui/Dialog.svelte';
	import LauncherPanel from './LauncherPanel.svelte';
</script>

<Dialog control={launcherDialog} title="Procurar" width="min(620px, 94vw)">
	{#snippet actions()}
		<LauncherPanel />
	{/snippet}
</Dialog>
