<script lang="ts">
	import type { TextField } from '@lotexiu/typescript';
	import { track, part } from '$lib/reactive.svelte';

	const ERROR_MESSAGES: Readonly<Record<string, string>> = {
		required: 'Obrigatório',
		pattern: 'Formato incompleto',
		tooLong: 'Texto longo demais'
	};

	let { control, label, placeholder }: { control: TextField<unknown>; label: string; placeholder?: string } = $props();

	const value = $derived(track(() => control.value()));
	const invalid = $derived(track(() => control.showError()));
	const message = $derived(
		track(() => {
			const error = control.error();
			return error === undefined ? '' : (ERROR_MESSAGES[error] ?? error);
		})
	);

	function typeInto(element: HTMLInputElement) {
		const { caret } = control.input(element.value, element.selectionStart ?? undefined);
		element.value = control.value();
		element.setSelectionRange(caret, caret);
	}
</script>

<span style="display: grid; gap: 2px; width: 100%">
	<input
		class="field"
		aria-label={label}
		{placeholder}
		value={value.current}
		style:border-color={invalid.current ? 'var(--danger)' : null}
		oninput={(event) => typeInto(event.currentTarget)}
		onfocus={() => control.focus()}
		onblur={() => control.blur()}
		{@attach part(control, 'input')}
	/>
	<span class="small" style="color: var(--danger); min-height: 16px" {@attach part(control, 'error')}>{message.current}</span>
</span>
