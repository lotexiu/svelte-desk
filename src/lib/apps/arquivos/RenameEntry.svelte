<script lang="ts">
	import { finishRenaming } from '@lotexiu/atlas/apps/arquivos/state';

	let { name }: { name: string } = $props();

	let finished = false;

	function finish(typed: string | undefined) {
		if (finished) return;
		finished = true;
		finishRenaming(typed);
	}

	function handleKey(event: KeyboardEvent & { currentTarget: HTMLInputElement }) {
		event.stopPropagation();
		if (event.key === 'Enter') finish(event.currentTarget.value);
		if (event.key === 'Escape') finish(undefined);
	}

	function selectStem(element: HTMLInputElement) {
		queueMicrotask(() => {
			const dot = element.value.lastIndexOf('.');
			element.focus();
			element.setSelectionRange(0, dot > 0 ? dot : element.value.length);
		});
	}
</script>

<input class="desk-icon-rename" aria-label="Novo nome" value={name} onclick={(event) => event.stopPropagation()} ondblclick={(event) => event.stopPropagation()} onblur={(event) => finish(event.currentTarget.value)} onkeydown={handleKey} {@attach selectStem} />
