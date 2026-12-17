<script lang="ts">
	import type { Snippet } from 'svelte';

	let { label, children }: { label: string; children: Snippet } = $props();
</script>

<div class="row">
	<span class="small" style="width: 170px">{label}</span>
	<div class="grow">{@render children()}</div>
</div>
