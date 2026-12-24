<script lang="ts">
	import { startRecording } from '@lotexiu/atlas/shell/key-shortcuts';
	import type { TKeyRow } from '@lotexiu/atlas/shell/key-shortcuts';

	let { row, recording }: { row: TKeyRow; recording: boolean } = $props();
</script>

{#snippet combinations()}
	{#each row.combinations as keys, position (position)}
		<span class="keys-combination">
			{#if position > 0}<span class="muted">ou</span>{/if}
			{#each keys as key (key)}<kbd class="kbd">{key}</kbd>{/each}
		</span>
	{/each}
{/snippet}

<div class="keys-row" data-key-action={row.editable ? row.id : undefined}>
	<span>{row.title}</span>
	{#if row.editable}
		<button type="button" class="keys-edit" aria-pressed={recording} data-changed={row.changed ? '' : undefined} aria-label="Trocar o atalho de {row.title}" onclick={() => startRecording(row.id)}>
			{#if recording}
				Aperte as teclas…
			{:else if row.combinations.length === 0}
				<span class="muted">Definir</span>
			{:else}
				{@render combinations()}
			{/if}
		</button>
	{:else}
		<span class="keys-fixed">{@render combinations()}</span>
	{/if}
</div>
