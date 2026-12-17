<script lang="ts">
	import type { Combobox } from '@lotexiu/typescript';
	import { layer, track, outsidePointer, part } from '@lotexiu/svelte';
	import ChoiceOption from './ChoiceOption.svelte';

	let { control, label }: { control: Combobox<unknown, string>; label: string } = $props();

	const text = $derived(track(() => control.inputValue()));
	const entries = $derived(track(() => control.collection.entries()));
	const empty = $derived(track(() => control.empty()));
	const open = $derived(track(() => control.open()));
</script>

<div style="position: relative; width: 100%" {@attach outsidePointer(() => control.interactOutside())} {@attach layer(control, control.open)}>
	<input class="field" aria-label={label} value={text.current} placeholder="Digite para buscar…" oninput={(event) => control.input(event.currentTarget.value)} onkeydown={control.keydown} onblur={() => control.commit()} onclick={() => control.show()} {@attach part(control, 'input')} />
	<div class="listbox" hidden={!open.current} style="position: absolute; z-index: 20; top: calc(100% + 4px); left: 0; right: 0" {@attach part(control, 'listbox')}>
		{#if empty.current}
			<div class="muted small" style="padding: 8px">Nenhum resultado.</div>
		{/if}
		{#each entries.current as entry (entry.key)}
			<ChoiceOption {control} optionKey={entry.key} label={entry.label} onchoose={() => control.choose(entry.key)} />
		{/each}
	</div>
</div>
