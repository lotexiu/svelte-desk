<script lang="ts">
	import type { Combobox, Listbox, Select } from '@lotexiu/typescript';
	import { track, part } from '$lib/reactive.svelte';
	import Icon from './Icon.svelte';

	type TChoiceControl = Select<unknown, string> | Combobox<unknown, string> | Listbox<unknown, string>;

	let { control, optionKey, label, onchoose }: { control: TChoiceControl; optionKey: string; label: string; onchoose: (event: MouseEvent) => void } = $props();

	const selected = $derived(track(() => control.parts.option(optionKey)['aria-selected'] === 'true'));
</script>

<div class="option" role="option" aria-selected={selected.current} tabindex="-1" onpointerdown={(event) => event.preventDefault()} onpointerenter={() => control.hover(optionKey)} onclick={onchoose} onkeydown={() => undefined} {@attach part(control, 'option', optionKey)}>
	<span class="row" style="gap: 8px">
		<span style="width: 14px; display: inline-grid">
			{#if selected.current}
				<Icon name="Check" size={14} />
			{/if}
		</span>
		{label}
	</span>
</div>
