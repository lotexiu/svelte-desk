<script lang="ts">
	import { Form } from '@lotexiu/typescript';
	import type { TControlDefinitions } from '@lotexiu/typescript';
	import { notify } from '@lotexiu/atlas/core/notifications';
	import { fromReactive } from '@lotexiu/svelte';
	import FormControl from '$lib/ui/FormControl.svelte';

	const REGISTRATION_DEFINITIONS = {
		name: { kind: 'text', label: 'Nome completo', default: '', required: true, maxLength: 60 },
		phone: { kind: 'text', label: 'Telefone', default: '', mask: '(00) 00000-0000' },
		postalCode: { kind: 'text', label: 'CEP', default: '', mask: '00000-000' },
		age: { kind: 'range', label: 'Idade', default: 30, min: 18, max: 90, step: 1 },
		plan: { kind: 'choice', label: 'Plano', default: 'basic', options: ['basic', 'plus', 'pro'], optionLabels: { basic: 'Básico', plus: 'Plus', pro: 'Pro' }, control: 'radio' },
		contact: { kind: 'choice', label: 'Contato preferido', default: 'email', options: ['email', 'phone', 'message'], optionLabels: { email: 'E-mail', phone: 'Ligação', message: 'Mensagem' } },
		newsletter: { kind: 'toggle', label: 'Receber novidades', default: false, control: 'checkbox' },
		notifications: { kind: 'toggle', label: 'Notificações', default: true }
	} as const satisfies TControlDefinitions;

	const EXAMPLE_VALUES = { name: 'Maria Souza', phone: '11987654321', postalCode: '01310100', age: 41, plan: 'pro', contact: 'phone', newsletter: true, notifications: false } as const;

	const form = new Form({ id: 'registration', definitions: REGISTRATION_DEFINITIONS });
	const values = fromReactive(form.values);
	const invalid = fromReactive(form.invalid);
	const dirty = fromReactive(form.dirty);
	let saved: string | null = $state(null);
	const valuesText = $derived(JSON.stringify(values.current, null, 1));

	function save() {
		saved = valuesText;
		notify('Formulário salvo', 'Nada é enviado: os dados aparecem só nesta janela.');
	}
</script>

<div class="page">
	<div>
		<h1>Formulário gerado</h1>
		<p class="muted small">Só a lista de definições existe aqui: o Form cria os controles certos (campo com máscara, slider, rádio, seleção, caixa e chave), valida e acompanha o que mudou.</p>
	</div>
	<div class="row small">
		<span class="badge" data-tone={invalid.current ? 'danger' : 'success'}>{invalid.current ? 'campos pendentes' : 'tudo certo'}</span>
		<span class="badge" data-tone={dirty.current ? 'warning' : undefined}>{dirty.current ? 'alterado' : 'sem alterações'}</span>
	</div>
	<div class="grid" style="grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); align-items: start">
		<div class="card">
			{#each form.fields as field (field.id)}
				<div class="grid" style="gap: 4px">
					<span class="small muted">{field.definition.label}</span>
					<FormControl control={field.control} label={field.definition.label} />
				</div>
			{/each}
			<div class="row">
				<button class="btn" data-kind="primary" disabled={invalid.current} onclick={save}>Salvar</button>
				<button class="btn" onclick={() => form.assign(EXAMPLE_VALUES)}>Preencher exemplo</button>
				<button class="btn" disabled={!dirty.current} onclick={() => form.reset()}>Restaurar padrões</button>
			</div>
		</div>
		<div class="grid" style="gap: 4px">
			<h3>valores</h3>
			<pre class="code">{valuesText}</pre>
			{#if saved !== null}
				<h3>último salvo</h3>
				<pre class="code">{saved}</pre>
			{/if}
		</div>
	</div>
</div>
