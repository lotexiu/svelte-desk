<script lang="ts">
	import { SERIES_COLORS } from '@lotexiu/atlas/ui/charts/palette';

	let { names, hidden, ontoggle }: { names: readonly string[]; hidden?: ReadonlySet<string>; ontoggle?: (name: string) => void } = $props();
</script>

<div class="row small" style="gap: 12px">
	{#each names as name, index (name)}
		<button type="button" class="help-link" style="color: inherit; text-decoration: none; display: inline-flex; align-items: center; gap: 6px" style:opacity={hidden?.has(name) ? 0.35 : 1} onclick={() => ontoggle?.(name)}>
			<span style="width: 10px; height: 10px; border-radius: 3px; background: {SERIES_COLORS[index % SERIES_COLORS.length]}"></span>
			{name}
		</button>
	{/each}
</div>
