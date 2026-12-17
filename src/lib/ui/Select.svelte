<script lang="ts">
	import type { Select } from '@lotexiu/typescript';
	import { bindLayer, track, part } from '$lib/reactive.svelte';
	import ChoiceOption from './ChoiceOption.svelte';
	import Icon from './Icon.svelte';

	let { control, label, placeholder = 'Selecione…', opensUpward = false }: { control: Select<unknown, string>; label: string; placeholder?: string; opensUpward?: boolean } = $props();

	const entries = $derived(track(() => control.collection.entries()));
	const selectedLabel = $derived(track(() => control.selectedLabel()));
	const open = $derived(track(() => control.open()));

	bindLayer(() => control, () => open.current);
</script>

<div style="position: relative; width: 100%">
	<span hidden {@attach part(control, 'label')}>{label}</span>
	<div class="field row" style="justify-content: space-between; cursor: pointer; flex-wrap: nowrap" role="combobox" aria-controls="" aria-expanded={open.current} tabindex="0" onclick={() => control.toggleOpen()} onkeydown={control.keydown} onblur={() => control.hide()} {@attach part(control, 'trigger')}>
		<span>{selectedLabel.current ?? placeholder}</span>
		<Icon name="ChevronDown" />
	</div>
	<div class="listbox" hidden={!open.current} style="position: absolute; z-index: 20; left: 0; right: 0; {opensUpward ? 'bottom' : 'top'}: calc(100% + 4px)" {@attach part(control, 'listbox')}>
		{#each entries.current as entry (entry.key)}
			<ChoiceOption {control} optionKey={entry.key} label={entry.label} onchoose={() => control.choose(entry.key)} />
		{/each}
	</div>
</div>
