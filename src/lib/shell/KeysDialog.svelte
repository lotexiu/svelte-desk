<script lang="ts">
	import { keysDialog } from '@lotexiu/atlas/shell/key-shortcuts';
	import Dialog from '$lib/ui/Dialog.svelte';
	import KeysGuide from '$lib/ui/KeysGuide.svelte';
</script>

<Dialog control={keysDialog} title="Atalhos de teclado" width="min(920px, 94vw)">
	{#snippet actions()}
		<KeysGuide focusSearch />
	{/snippet}
</Dialog>
