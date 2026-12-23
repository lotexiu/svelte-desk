<script lang="ts">
	import { desk, windowDesk } from '@lotexiu/atlas/core/desk';
	import { fromReactive } from '@lotexiu/svelte';

	const rectangle = fromReactive(windowDesk.previewRect);
	const windows = fromReactive(desk.windows);
</script>

{#if rectangle.current !== undefined}
	<div
		class="snap-preview"
		style:translate="{rectangle.current.x}px {rectangle.current.y}px"
		style:width="{rectangle.current.width}px"
		style:height="{rectangle.current.height}px"
		style:z-index={windows.current.length - 1}
	></div>
{/if}
