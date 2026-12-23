<script lang="ts">
	import { TextField } from '@lotexiu/typescript';
	import type { TMaskSpec } from '@lotexiu/atlas/apps/mascaras/specs';
	import { fromReactive } from '@lotexiu/svelte';
	import TextFieldView from '$lib/ui/TextField.svelte';

	let { spec }: { spec: TMaskSpec } = $props();

	const field = new TextField<unknown>({ mask: spec.mask, validators: spec.validators });
	const text = fromReactive(field.value);
	const unmasked = fromReactive(field.unmasked);
	const typed = fromReactive(field.typed);
	const error = fromReactive(field.error);
	const typedText = $derived(typed.current === undefined || typed.current === '' ? '—' : String(typed.current));
</script>

<div class="grid">
	<div class="card">
		<TextFieldView control={field} label={spec.label} placeholder="Digite aqui" />
		<div class="row">
			<button class="btn" data-size="small" onclick={() => field.input(spec.example)}>Preencher exemplo</button>
			<button class="btn" data-size="small" onclick={() => field.reset()}>Limpar</button>
		</div>
		<p class="small muted">{spec.hint}</p>
	</div>
	<div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(160px, 1fr))">
		<div class="card stat"><span class="muted small">Texto</span><strong class="mono" style="font-size: 14px">{text.current === '' ? '—' : text.current}</strong></div>
		<div class="card stat"><span class="muted small">Sem a máscara</span><strong class="mono" style="font-size: 14px">{unmasked.current === '' ? '—' : unmasked.current}</strong></div>
		<div class="card stat"><span class="muted small">Valor tipado</span><strong class="mono" style="font-size: 14px">{typedText}</strong></div>
		<div class="card stat"><span class="muted small">Erro</span><strong class="mono" style="font-size: 14px">{error.current ?? 'nenhum'}</strong></div>
	</div>
	<pre class="code">{spec.code}</pre>
</div>
