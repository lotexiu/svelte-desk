<script lang="ts">
	import { framesPerSecond } from '@lotexiu/atlas/core/metrics';
	import { fromReactive } from '@lotexiu/svelte';

	const latest = fromReactive(framesPerSecond.latest);
</script>

<span title="Quadros por segundo">{latest.current === undefined ? '—' : Math.round(latest.current)} fps</span>
