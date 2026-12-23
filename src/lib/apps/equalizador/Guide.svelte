<script lang="ts">
	import { CONTROL_GUIDE, REGIONS, TYPE_GUIDE } from '@lotexiu/atlas/apps/equalizador/guide-texts';
	import { BAND_KIND_KEYS } from '@lotexiu/atlas/apps/equalizador/kinds';
	import { RECIPES } from '@lotexiu/atlas/apps/equalizador/presets';
	import type { TRecipe } from '@lotexiu/atlas/apps/equalizador/presets';
	import FilterShape from './FilterShape.svelte';

	let { onApply }: { onApply: (recipe: TRecipe) => void } = $props();

	const types = BAND_KIND_KEYS;
</script>

<div style="display: grid; gap: var(--gap)">
	<p class="muted small">
		Um equalizador é uma fila de filtros. Cada banda é um filtro: a frequência diz onde ele atua, o
		tipo diz o formato, o ganho diz quanto aumenta ou reduz e o Q diz quão estreito ele é.
	</p>
	<p class="muted small">
		A curva é calculada com os mesmos filtros analógicos (RLC BT) que processam o som, então o
		desenho é o que se ouve. Puxe a linha para criar uma banda, role para mudar o Q e use Delete para remover.
	</p>
	<h3>Tipos de filtro</h3>
	<div class="grid equalizer-cards">
		{#each types as type (type)}
			<div class="card">
				<h3>{TYPE_GUIDE[type].label}</h3>
				<FilterShape {type} />
				<p class="small">{TYPE_GUIDE[type].does}</p>
				<p class="muted small"><b>Lembra:</b> {TYPE_GUIDE[type].reminds}</p>
				<p class="muted small"><b>Bom para:</b> {TYPE_GUIDE[type].goodFor}</p>
			</div>
		{/each}
	</div>
	<h3>Receitas para ouvir</h3>
	<p class="muted small">
		Aplicar uma receita troca todas as bandas. Dá para desfazer em “Desfazer preset”.
	</p>
	<div class="grid equalizer-cards">
		{#each RECIPES as recipe (recipe.name)}
			<div class="card">
				<h3>{recipe.name}</h3>
				<p class="muted small">{recipe.description}</p>
				<button type="button" class="btn" data-size="small" onclick={() => onApply(recipe)}
					>Aplicar</button
				>
			</div>
		{/each}
	</div>
	<h3>Regiões de frequência</h3>
	<div class="card">
		{#each REGIONS as region (region.name)}
			<p class="small"><b>{region.range} · {region.name}.</b> {region.description}</p>
		{/each}
	</div>
	<h3>Controles e atalhos</h3>
	<div class="card">
		{#each CONTROL_GUIDE as [name, description] (name)}
			<p class="small"><b>{name}.</b> {description}</p>
		{/each}
	</div>
</div>
