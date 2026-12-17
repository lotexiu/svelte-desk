<script lang="ts">
	import type { Snippet } from 'svelte';

	let { title, summary, children, inspector }: { title: string; summary: string; children: Snippet; inspector?: Snippet } = $props();
</script>

<section class="card">
	<div>
		<h2>{title}</h2>
		<p class="muted small">{summary}</p>
	</div>
	<div class="grid" style="align-items: start" style:grid-template-columns={inspector === undefined ? '1fr' : 'minmax(0, 1fr) minmax(0, 1fr)'}>
		<div class="grid">{@render children()}</div>
		{#if inspector !== undefined}
			{@render inspector()}
		{/if}
	</div>
</section>
