<script lang="ts">
	import { track } from '$lib/reactive.svelte';

	let { title, value, parts }: { title: string; value: () => unknown; parts: Readonly<Record<string, () => unknown>> } = $props();

	const text = $derived(
		track(() => {
			const attributes = Object.fromEntries(Object.entries(parts).map(([name, factory]) => [name, factory()]));
			return JSON.stringify({ value: value(), parts: attributes }, null, 1);
		})
	);
</script>

<div class="grid" style="gap: 4px">
	<h3>{title}</h3>
	<pre class="code" style="max-height: 180px">{text.current}</pre>
</div>
