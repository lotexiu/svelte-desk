<script lang="ts">
	import { createNote, NOTE_STATUS_LABELS, noteList, noteStatus, noteSummary, noteText, openNote, removeNote, resumeNotes, showNote, typeNote } from '@lotexiu/atlas/apps/bloco-de-notas/state';
	import { downloadEntry } from '@lotexiu/atlas/apps/imagens/state';
	import { renameEntry } from '@lotexiu/atlas/system/files/store';
	import { fromReactive } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';

	resumeNotes();

	const notes = fromReactive(noteList);
	const note = fromReactive(openNote);
	const text = fromReactive(noteText);
	const status = fromReactive(noteStatus);
	const summary = fromReactive(noteSummary);

	function rename(identifier: string, field: HTMLInputElement) {
		if (!renameEntry(identifier, field.value)) field.value = note.current?.name ?? '';
	}
</script>

<div class="notes">
	<nav class="notes-list" aria-label="Textos">
		<button type="button" class="btn" data-size="small" onclick={() => createNote()}><Icon name="Plus" size={14} /> Novo texto</button>
		{#each notes.current as entry (entry.id)}
			<button type="button" class="files-place" aria-current={entry.id === note.current?.id ? 'page' : undefined} onclick={() => showNote(entry.id)}><Icon name="FileText" /><span>{entry.name}</span></button>
		{/each}
	</nav>
	{#if note.current !== undefined}
		{@const current = note.current}
		<div class="notes-sheet">
			<div class="notes-title">
				<input class="field" aria-label="Nome do arquivo" value={current.name} onblur={(event) => rename(current.id, event.currentTarget)} onkeydown={(event) => event.key === 'Enter' && event.currentTarget.blur()} />
				<button type="button" class="btn" data-size="small" data-icon aria-label="Baixar" title="Baixar" onclick={() => downloadEntry(current.id)}><Icon name="Download" /></button>
				<button type="button" class="btn" data-size="small" data-icon aria-label="Mover para a lixeira" title="Mover para a lixeira" onclick={() => removeNote()}><Icon name="Trash2" /></button>
			</div>
			<textarea aria-label="Texto" spellcheck="false" disabled={status.current === 'loading'} value={text.current} oninput={(event) => typeNote(event.currentTarget.value)}></textarea>
			<div class="files-status"><span>{summary.current}</span><span role="status">{NOTE_STATUS_LABELS[status.current]}</span></div>
		</div>
	{:else}
		<p class="empty">Escolha um texto ou crie um novo.</p>
	{/if}
</div>
