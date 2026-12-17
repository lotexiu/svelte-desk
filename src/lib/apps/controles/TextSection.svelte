<script lang="ts">
	import { cpf } from '@lotexiu/br';
	import { TextField } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import PartsInspector from '$lib/ui/PartsInspector.svelte';
	import Showcase from '$lib/ui/Showcase.svelte';
	import TextFieldView from '$lib/ui/TextField.svelte';

	const phone = new TextField({ mask: '(00) 00000-0000', required: true });
	const documentField = new TextField({ mask: '000.000.000-00', validators: [(text) => (cpf.check(text).ok ? undefined : 'CPF inválido')] });
	const nickname = new TextField({ maxLength: 12 });
	const phoneValue = fromReactive(phone.value);
	const documentValue = fromReactive(documentField.value);
</script>

<div class="grid">
	<Showcase title="Máscara de telefone" summary="A máscara reposiciona o cursor sozinha; o controle devolve o texto e a posição do caret.">
		<TextFieldView control={phone} label="Telefone" placeholder="(00) 00000-0000" />
		{#snippet inspector()}
			<PartsInspector title="texto: {phoneValue.current}" value={phone.value} parts={{ input: phone.parts.input, error: phone.parts.error }} />
		{/snippet}
	</Showcase>
	<Showcase title="CPF validado (@lotexiu/br)" summary="Máscara de entrada mais um validador que usa os dígitos verificadores. Teste 529.982.247-25.">
		<TextFieldView control={documentField} label="CPF" placeholder="000.000.000-00" />
		{#snippet inspector()}
			<PartsInspector title="texto: {documentValue.current}" value={documentField.value} parts={{ input: documentField.parts.input, error: documentField.parts.error }} />
		{/snippet}
	</Showcase>
	<Showcase title="Limite de tamanho" summary="maxLength corta o excesso na digitação (inclusive ao colar).">
		<TextFieldView control={nickname} label="Apelido" placeholder="até 12 letras" />
	</Showcase>
</div>
