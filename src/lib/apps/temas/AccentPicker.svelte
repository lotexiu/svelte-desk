<script lang="ts">
	import { ColorUtils } from '@lotexiu/typescript';
	import type { TColor } from '@lotexiu/typescript';
	import { chooseAccent, deskTheme } from '@lotexiu/atlas/themes/engine';
	import { fromReactive } from '@lotexiu/svelte';

	const SWATCHES = ['#7c5cff', '#3b82f6', '#1fb5d6', '#27d65a', '#9bbc0f', '#f5b82e', '#ff5a36', '#f06292', '#ff2bd6', '#a1a1aa'];

	const roles = fromReactive(deskTheme.roles);
	const current = $derived(ColorUtils.toHex((roles.current as Record<string, TColor>)['accent']));

	const isCurrent = (swatch: string) => swatch.toLowerCase() === current.toLowerCase();
</script>

<div class="row" style="gap: 8px">
	{#each SWATCHES as swatch (swatch)}
		<button
			type="button"
			style="width: 24px; height: 24px; border-radius: 50%; cursor: pointer; padding: 0"
			aria-label="Usar {swatch}"
			aria-pressed={isCurrent(swatch)}
			style:border={isCurrent(swatch) ? '3px solid var(--text)' : '2px solid var(--outline)'}
			style:background={swatch}
			onclick={() => chooseAccent(swatch)}
		></button>
	{/each}
	<label class="row small" style="gap: 6px">
		<input type="color" aria-label="Outra cor" style="width: 32px; height: 28px; padding: 0; border: var(--border-width) solid var(--outline); background: transparent; border-radius: var(--radius); cursor: pointer" value={current} oninput={(event) => chooseAccent(event.currentTarget.value)} />
		outra
	</label>
	<span class="badge mono">{current}</span>
	<button class="btn" data-size="small" onclick={() => chooseAccent(undefined)}>Voltar à cor do estilo</button>
</div>
