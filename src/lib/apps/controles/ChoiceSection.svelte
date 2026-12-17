<script lang="ts">
	import { Combobox, Listbox, Select } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import ComboboxView from '$lib/ui/Combobox.svelte';
	import ListboxView from '$lib/ui/Listbox.svelte';
	import PartsInspector from '$lib/ui/PartsInspector.svelte';
	import SelectView from '$lib/ui/Select.svelte';
	import Showcase from '$lib/ui/Showcase.svelte';

	const COUNTRIES = ['Alemanha', 'Argentina', 'Austrália', 'Brasil', 'Canadá', 'Chile', 'França', 'Japão', 'México', 'Portugal', 'Uruguai'];
	const TOPPINGS = ['Queijo', 'Calabresa', 'Cebola', 'Azeitona', 'Manjericão', 'Tomate'];

	const size = new Select<unknown, string>({ items: [{ value: 'small', label: 'Pequeno' }, { value: 'medium', label: 'Médio' }, { value: 'large', label: 'Grande' }] });
	const country = new Combobox<unknown, string>({ items: COUNTRIES.map((name) => ({ value: name, label: name })) });
	const toppings = new Listbox<unknown, string>({ items: TOPPINGS.map((name) => ({ value: name, label: name })), selectionMode: 'multiple' });
	const sizeValue = fromReactive(size.value);
	const countryValue = fromReactive(country.value);
	const toppingsValue = fromReactive(toppings.value);
</script>

<div class="grid">
	<Showcase title="Select" summary="Lista fechada com foco no gatilho. Setas navegam, Enter escolhe, Escape fecha, digitar salta para a opção.">
		<SelectView control={size} label="Tamanho" />
		{#snippet inspector()}
			<PartsInspector title="escolhido: {sizeValue.current ?? '—'}" value={size.value} parts={{ trigger: size.parts.trigger, listbox: size.parts.listbox }} />
		{/snippet}
	</Showcase>
	<Showcase title="Combobox" summary="Campo de texto que filtra as opções enquanto você digita (sem acento e sem diferenciar maiúsculas).">
		<ComboboxView control={country} label="País" />
		{#snippet inspector()}
			<PartsInspector title="escolhido: {countryValue.current ?? '—'}" value={country.value} parts={{ input: country.parts.input, listbox: country.parts.listbox }} />
		{/snippet}
	</Showcase>
	<Showcase title="Listbox (seleção múltipla)" summary="Clique alterna; Shift estende; Ctrl+A seleciona tudo.">
		<ListboxView control={toppings} label="Ingredientes" />
		<div class="row"><button class="btn" data-size="small" onclick={() => toppings.clearSelection()}>limpar</button></div>
		{#snippet inspector()}
			<PartsInspector title="{toppingsValue.current.length} selecionados" value={toppings.value} parts={{ root: toppings.parts.root }} />
		{/snippet}
	</Showcase>
</div>
