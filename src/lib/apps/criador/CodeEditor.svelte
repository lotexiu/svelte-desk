<script lang="ts">
	import type { TSegment } from '@lotexiu/atlas/apps/criador/highlight';

	let {
		label,
		value,
		segments,
		onchange
	}: {
		label: string;
		value: string;
		segments?: readonly TSegment[];
		onchange: (value: string) => void;
	} = $props();

	let layer: HTMLPreElement | null = $state(null);

	function syncScroll(event: Event) {
		if (layer === null) return;
		const editor = event.currentTarget as HTMLTextAreaElement;
		layer.scrollTop = editor.scrollTop;
		layer.scrollLeft = editor.scrollLeft;
	}
</script>

<div class="code-editor">
	<pre
		bind:this={layer}
		aria-hidden="true">{#if segments === undefined}{value}{:else}{#each segments as segment, index (index)}<span
					data-kind={segment.kind}>{segment.text}</span
				>{/each}{/if}
</pre>
	<textarea
		aria-label={label}
		{value}
		wrap="off"
		spellcheck="false"
		autocapitalize="off"
		autocomplete="off"
		oninput={(event) => onchange(event.currentTarget.value)}
		onscroll={syncScroll}></textarea>
</div>
