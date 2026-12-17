<script lang="ts">
	let { title, summary }: { title: string; summary: string } = $props();
</script>

<div>
	<h1>{title}</h1>
	<p class="muted small">{summary}</p>
</div>
