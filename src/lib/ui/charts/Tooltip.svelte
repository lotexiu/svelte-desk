<script lang="ts">
	import type { Snippet } from 'svelte';

	let { x, y, children }: { x: number; y: number; children: Snippet } = $props();
</script>

<div class="card" style="position: absolute; left: {x}px; top: {y}px; pointer-events: none; padding: 6px 10px; font-size: 12px; z-index: 5; white-space: nowrap; transform: translate(-50%, -110%)">
	{@render children()}
</div>
