<script lang="ts">
	import { Select, signal, Switch, TextField } from '@lotexiu/typescript';
	import { FEEDBACK_KINDS, issueAddress } from '@lotexiu/atlas/apps/feedback/issue';
import { FEEDBACK_TARGETS } from '$lib/framework';
	import { deskTheme } from '@lotexiu/atlas/themes/engine';
	import { fromReactive } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';
	import PageHeader from '$lib/ui/PageHeader.svelte';
	import SelectView from '$lib/ui/Select.svelte';
	import SwitchView from '$lib/ui/Switch.svelte';
	import TextFieldView from '$lib/ui/TextField.svelte';

	const kindValue = signal<string | undefined>('bug');
	const targetValue = signal<string | undefined>('svelte-desk');
	const kind = new Select<unknown, string>({ items: FEEDBACK_KINDS.map(({ value, label }) => ({ value, label })), value: kindValue });
	const target = new Select<unknown, string>({ items: FEEDBACK_TARGETS.map((entry) => ({ ...entry })), value: targetValue });
	const title = new TextField<unknown>({ maxLength: 120 });
	const environment = new Switch({ value: true });
	const chosenKind = fromReactive(kindValue);
	const chosenTarget = fromReactive(targetValue);
	const titleText = fromReactive(title.value);
	const includeEnvironment = fromReactive(environment.value);
	const style = fromReactive(deskTheme.style);
	const mode = fromReactive(deskTheme.mode);
	let descriptionText = $state('');

	const kindEntry = $derived(FEEDBACK_KINDS.find((entry) => entry.value === chosenKind.current) ?? FEEDBACK_KINDS[0]);
	const details = $derived(`estilo ${style.current.name} (${mode.current}), tela ${window.innerWidth}×${window.innerHeight}, navegador ${navigator.userAgent}`);
	const body = $derived([descriptionText.trim() || kindEntry.template, includeEnvironment.current ? `\n---\nAmbiente: ${details}` : ''].join('\n'));
	const ready = $derived(titleText.current.trim().length > 0);

	function openIssue() {
		window.open(issueAddress(chosenTarget.current ?? 'svelte-desk', `${kindEntry.prefix}: ${titleText.current.trim()}`, body), '_blank', 'noopener,noreferrer');
	}
</script>

<div class="page">
	<PageHeader title="Enviar feedback" summary="Nada é enviado daqui: o botão abre o GitHub com a issue preenchida, e você revisa antes de publicar (precisa de uma conta no GitHub)." />
	<div class="card">
		<div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(200px, 1fr))">
			<div class="grid" style="gap: 4px"><span class="small muted">Tipo</span><SelectView control={kind} label="Tipo de feedback" /></div>
			<div class="grid" style="gap: 4px"><span class="small muted">Sobre</span><SelectView control={target} label="Sobre o que é" /></div>
		</div>
		<div class="grid" style="gap: 4px"><span class="small muted">Título</span><TextFieldView control={title} label="Título" placeholder="Resumo em uma linha" /></div>
		<label class="grid" style="gap: 4px">
			<span class="small muted">Descrição</span>
			<textarea class="field" rows="6" style="resize: vertical; padding: 10px" bind:value={descriptionText} placeholder={kindEntry.template.replaceAll('*', '')}></textarea>
		</label>
		<div class="row"><SwitchView control={environment} label="Incluir dados do ambiente" /><span class="small">Incluir estilo, tamanho da tela e navegador</span></div>
		{#if includeEnvironment.current}
			<p class="small muted mono" style="overflow-wrap: anywhere">{details}</p>
		{/if}
		<div class="row">
			<button type="button" class="btn" data-kind="primary" disabled={!ready} onclick={openIssue}><Icon name="ExternalLink" size={16} /> Abrir issue no GitHub</button>
			{#if !ready}<span class="small muted">Escreva um título para continuar.</span>{/if}
		</div>
	</div>
</div>
