<script lang="ts">
	import { TextField } from '@lotexiu/typescript';
	import TextFieldView from '$lib/ui/TextField.svelte';

	let {
		label,
		value,
		onCommit
	}: { label: string; value: number; onCommit: (value: number) => void } = $props();

	const control = new TextField();

	$effect(() => {
		control.set(String(value));
	});

	function commit() {
		const typed = control.value().trim().replace(',', '.');
		control.set(String(value));
		if (typed !== '' && Number.isFinite(Number(typed)) && Number(typed) !== value)
			onCommit(Number(typed));
	}
</script>

<div
	class="equalizer-number"
	role="presentation"
	onfocusout={commit}
	onkeydown={(event) => event.key === 'Enter' && commit()}
>
	<TextFieldView {control} {label} />
</div>
