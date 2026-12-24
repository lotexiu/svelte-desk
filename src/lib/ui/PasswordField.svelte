<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from './Icon.svelte';

	let {
		label,
		autoComplete,
		focused = false,
		value,
		change,
		children
	}: { label: string; autoComplete: 'current-password' | 'new-password'; focused?: boolean; value: string; change: (text: string) => void; children?: Snippet } = $props();

	let visible = $state(false);

	function focusOnMount(element: HTMLElement) {
		queueMicrotask(() => focused && element.focus());
	}
</script>

<span class="password-field">
	<input class="field" type={visible ? 'text' : 'password'} aria-label={label} placeholder={label} autocomplete={autoComplete} {value} oninput={(event) => change(event.currentTarget.value)} {@attach focusOnMount} />
	<div>
		<button type="button" class="window-button" aria-label={visible ? 'Esconder senha' : 'Mostrar senha'} aria-pressed={visible} onclick={() => (visible = !visible)}><Icon name={visible ? 'EyeOff' : 'Eye'} /></button>
		{@render children?.()}
	</div>
</span>
