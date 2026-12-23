<script lang="ts">
	import { MASK_SPECS } from '@lotexiu/atlas/apps/mascaras/specs';
	import PageHeader from '$lib/ui/PageHeader.svelte';
	import MaskPlayground from './MaskPlayground.svelte';

	let specIdentifier = $state(MASK_SPECS[0].id);
	const spec = $derived(MASK_SPECS.find((candidate) => candidate.id === specIdentifier) ?? MASK_SPECS[0]);
</script>

<div class="page">
	<PageHeader title="Máscaras" summary="Escolha uma máscara e digite: o texto é formatado a cada tecla, o cursor não pula, e a lib devolve o texto, os dígitos puros e o valor tipado." />
	<div class="row" style="gap: 4px">
		{#each MASK_SPECS as candidate (candidate.id)}
			<button class="btn" data-size="small" data-kind={candidate.id === spec.id ? 'primary' : undefined} onclick={() => (specIdentifier = candidate.id)}>{candidate.label}</button>
		{/each}
	</div>
	{#key spec.id}
		<MaskPlayground {spec} />
	{/key}
</div>
