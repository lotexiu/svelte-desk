<script lang="ts">
	import { fromReactive } from '@lotexiu/svelte';
	import { askReset, chosenReset, confirmReset, RESET_CHOICES, resetDialog } from '@lotexiu/atlas/apps/configuracoes/factory-reset';
	import Dialog from '$lib/ui/Dialog.svelte';
	import Icon from '$lib/ui/Icon.svelte';

	const chosen = fromReactive(chosenReset);
</script>

<div class="card" data-settings="reset">
	<h3>Restauração de fábrica</h3>
	{#each RESET_CHOICES as choice (choice.kind)}
		<div class="row">
			<p class="muted small grow">{choice.summary}</p>
			<button type="button" class="btn" data-kind={choice.kind === 'everything' ? 'danger' : undefined} onclick={() => askReset(choice)}><Icon name="RotateCcw" size={16} /> {choice.label}</button>
		</div>
	{/each}
	<Dialog control={resetDialog} title={`${chosen.current.label}?`} description={chosen.current.description}>
		{#snippet actions()}
			<button type="button" class="btn" onclick={() => resetDialog.hide()}>Cancelar</button>
			<button type="button" class="btn" data-kind="danger" onclick={confirmReset}>{chosen.current.confirm}</button>
		{/snippet}
	</Dialog>
</div>
