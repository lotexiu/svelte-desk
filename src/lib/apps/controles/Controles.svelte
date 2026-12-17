<script lang="ts">
	import { Tabs } from '@lotexiu/typescript';
	import TabsView from '$lib/ui/Tabs.svelte';
	import ChoiceSection from './ChoiceSection.svelte';
	import NavigationSection from './NavigationSection.svelte';
	import OverlaySection from './OverlaySection.svelte';
	import TextSection from './TextSection.svelte';
	import ToggleSection from './ToggleSection.svelte';

	const sections = new Tabs<unknown, string>({
		items: [
			{ value: 'toggle', label: 'Alternância' },
			{ value: 'choice', label: 'Escolha' },
			{ value: 'navigation', label: 'Navegação' },
			{ value: 'overlay', label: 'Sobreposição' },
			{ value: 'text', label: 'Texto' }
		]
	});
</script>

<div class="page">
	<div>
		<h1>Controles headless</h1>
		<p class="muted small">Cada controle abaixo é só estado e regras: quem desenha é este app. À direita, os atributos que o controle entrega em tempo real.</p>
	</div>
	<TabsView control={sections} label="Famílias de controles">
		{#snippet children(key)}
			{#if key === 'toggle'}
				<ToggleSection />
			{:else if key === 'choice'}
				<ChoiceSection />
			{:else if key === 'navigation'}
				<NavigationSection />
			{:else if key === 'overlay'}
				<OverlaySection />
			{:else if key === 'text'}
				<TextSection />
			{/if}
		{/snippet}
	</TabsView>
</div>
