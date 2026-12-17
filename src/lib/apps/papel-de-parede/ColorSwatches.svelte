<script lang="ts">
	import type { TExtractedColor } from '@lotexiu/typescript';

	let { colors, onchoose }: { colors: readonly TExtractedColor[]; onchoose: (hex: string) => void } = $props();
</script>

{#if colors.length === 0}
	<p class="muted small">Escolha um arquivo para ver as cores principais.</p>
{:else}
	<div class="row" style="gap: 10px; align-items: stretch">
		{#each colors as color (color.hex)}
			<button type="button" class="card" onclick={() => onchoose(color.hex)} title="Usar {color.hex} como cor de destaque" style="cursor: pointer; padding: 6px; gap: 6px; justify-items: center; min-width: 72px">
				<span style="width: 56px; height: 40px; border-radius: calc(var(--radius) / 2); background: {color.hex}; border: 1px solid var(--outline)"></span>
				<span class="mono small">{color.hex}</span>
				<span class="muted small">{Math.round(color.share * 100)}%</span>
			</button>
		{/each}
	</div>
{/if}
