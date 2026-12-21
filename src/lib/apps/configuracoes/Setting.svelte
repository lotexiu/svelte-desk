<script lang="ts">
	import type { Snippet } from 'svelte';

	let { label, children }: { label: string; children: Snippet } = $props();
</script>

<div class="row">
	<span class="small settings-label">{label}</span>
	<div class="grow">{@render children()}</div>
</div>
