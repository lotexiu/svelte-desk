<script lang="ts">
	import { chooseEffect, EFFECT_CHOICES, mouseEffect, NO_EFFECT } from '@lotexiu/atlas/effects/registry';
	import { fromReactive } from '@lotexiu/svelte';

	const choices: readonly { id: string; label: string; description: string; libraries: readonly string[] }[] = [{ id: NO_EFFECT, label: 'Nenhum', description: 'Sem física no fundo.', libraries: [] }, ...EFFECT_CHOICES];

	const current = fromReactive(mouseEffect);
	const selected = $derived(choices.find((choice) => choice.id === current.current) ?? choices[0]);
</script>

<div class="grid" style="gap: 8px">
	<div class="row" style="gap: 4px">
		{#each choices as choice (choice.id)}
			<button class="btn" data-size="small" data-kind={choice.id === current.current ? 'primary' : undefined} onclick={() => chooseEffect(choice.id)}>{choice.label}</button>
		{/each}
	</div>
	<p class="small muted">{selected.description}</p>
	<div class="row small">
		{#each selected.libraries as library (library)}
			<span class="badge">{library}</span>
		{/each}
	</div>
</div>
