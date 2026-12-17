<script lang="ts">
	import { framesPerSecond } from '$atlas/core/metrics';
	import { reactive } from '$lib/reactive.svelte';

	const latest = reactive(framesPerSecond.latest);
</script>

<span title="Quadros por segundo">{latest.current === undefined ? '—' : Math.round(latest.current)} fps</span>
