<script lang="ts">
	import { iconMarkup } from '@lotexiu/atlas/ui/icons';

	let { name, size = 16 }: { name: string; size?: number } = $props();
</script>

<span style="display: inline-flex; flex: none">{@html iconMarkup(name, size)}</span>
