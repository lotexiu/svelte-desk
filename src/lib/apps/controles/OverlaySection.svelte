<script lang="ts">
	import { Dialog, Popover } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import DialogView from '$lib/ui/Dialog.svelte';
	import PartsInspector from '$lib/ui/PartsInspector.svelte';
	import PopoverView from '$lib/ui/Popover.svelte';
	import Showcase from '$lib/ui/Showcase.svelte';

	const confirmation = new Dialog({ role: 'alertdialog' });
	const note = new Dialog({});
	const details = new Popover({ placement: 'bottom-start', offset: 8 });
	const reason = fromReactive(confirmation.lastDismiss);
</script>

<div class="grid">
	<Showcase title="Dialog modal" summary="Prende o foco com FocusUtils.trap, fecha com Escape ou clique fora e devolve o foco ao gatilho.">
		<div class="row">
			<button class="btn" data-kind="danger" onclick={() => confirmation.show()}>Excluir tudo…</button>
			<button class="btn" onclick={() => note.show()}>Abrir nota</button>
		</div>
		<span class="small muted">último motivo de fechamento: {reason.current ?? '—'}</span>
		<DialogView control={confirmation} title="Excluir tudo?" description="Esta ação não pode ser desfeita.">
			{#snippet actions()}
				<button class="btn" onclick={() => confirmation.hide()}>Cancelar</button>
				<button class="btn" data-kind="primary" onclick={() => confirmation.hide()}>Excluir</button>
			{/snippet}
		</DialogView>
		<DialogView control={note} title="Uma nota" description="Dialogs normais também prendem o foco. Tente apertar Tab várias vezes.">
			{#snippet actions()}
				<button class="btn" data-kind="primary" onclick={() => note.hide()}>Entendi</button>
			{/snippet}
		</DialogView>
		{#snippet inspector()}
			<PartsInspector title="parts" value={confirmation.value} parts={{ trigger: confirmation.parts.trigger, content: confirmation.parts.content }} />
		{/snippet}
	</Showcase>
	<Showcase title="Popover" summary="Flutuante ancorado ao botão. PositionUtils inverte o lado quando falta espaço e reposiciona ao rolar ou redimensionar.">
		<div class="row">
			<PopoverView control={details}>
				{#snippet triggerLabel()}Mostrar detalhes{/snippet}
				<div style="padding: 8px; max-width: 220px">
					<strong>Posição automática</strong>
					<p class="muted small">Arraste a janela até a borda da tela e abra de novo: o lado se ajusta.</p>
				</div>
			</PopoverView>
		</div>
		{#snippet inspector()}
			<PartsInspector title="parts" value={details.value} parts={{ trigger: details.parts.trigger }} />
		{/snippet}
	</Showcase>
</div>
