<script lang="ts">
	import { handleTerminalKey, terminalInput, terminalLines, terminalPrompt } from '@lotexiu/atlas/apps/terminal/state';
	import { fromReactive } from '@lotexiu/svelte';

	const lines = fromReactive(terminalLines);
	const text = fromReactive(terminalInput);
	const prompt = fromReactive(terminalPrompt);

	let screen: HTMLDivElement | null = $state(null);
	let field: HTMLInputElement | null = $state(null);

	$effect(() => {
		if (lines.current.length > 0) screen?.scrollTo({ top: screen.scrollHeight });
	});

	function focusField() {
		if (window.getSelection()?.isCollapsed !== false) field?.focus();
	}

	function focusOnMount(element: HTMLElement) {
		queueMicrotask(() => element.focus());
	}
</script>

<div bind:this={screen} class="terminal" role="presentation" onclick={focusField}>
	<div role="log" aria-label="Saída do terminal">
		{#each lines.current as line (line.id)}
			<pre data-kind={line.kind}>{#if line.prompt !== undefined}<span class="terminal-prompt">{line.prompt}{' '}</span>{/if}{line.text}</pre>
		{/each}
	</div>
	<div class="terminal-line">
		<span class="terminal-prompt">{prompt.current}</span>
		<input bind:this={field} data-window-keys aria-label="Comando" autocomplete="off" autocapitalize="off" spellcheck="false" value={text.current} oninput={(event) => terminalInput.set(event.currentTarget.value)} onkeydown={handleTerminalKey} {@attach focusOnMount} />
	</div>
</div>
