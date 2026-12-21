<script lang="ts">
	import type { NumberField } from '@lotexiu/typescript';
	import { part, track } from '@lotexiu/svelte';

	let { control, label, className = 'field' }: { control: NumberField; label: string; className?: string } = $props();

	const text = $derived(track(() => control.text()));
	const invalid = $derived(track(() => control.invalid()));

	function listenWheel(element: HTMLInputElement) {
		const wheel = control.wheel;
		element.addEventListener('wheel', wheel, { passive: false });
		return () => element.removeEventListener('wheel', wheel);
	}
</script>

<input
	class={className}
	aria-label={label}
	value={text.current}
	style:border-color={invalid.current ? 'var(--danger)' : null}
	oninput={(event) => control.input(event.currentTarget.value)}
	onkeydown={control.keydown}
	onfocus={control.focus}
	onblur={control.blur}
	{@attach part(control, 'input')}
	{@attach listenWheel}
/>
