<script lang="ts">
	import type { Menu } from '@lotexiu/typescript';
	import { bindLayer, track, outsidePointer, part } from '$lib/reactive.svelte';
	import Icon from './Icon.svelte';
	import MenuEntry from './MenuEntry.svelte';

	let { control, label }: { control: Menu<unknown, string>; label: string } = $props();

	let root: HTMLDivElement | null = $state(null);
	let list: HTMLDivElement | null = $state(null);
	const entries = $derived(track(() => control.collection.entries()));
	const open = $derived(track(() => control.value()));

	outsidePointer(() => [root], () => control.interactOutside(), () => open.current);
	bindLayer(() => control, () => open.current);

	function pressKey(event: KeyboardEvent) {
		if (control.keydown(event)) list?.focus();
	}
</script>

<div bind:this={root} style="position: relative; display: inline-block">
	<button
		type="button"
		class="btn"
		onclick={() => {
			control.toggle();
			list?.focus();
		}}
		onkeydown={pressKey}
		{@attach part(control, 'trigger')}
	>
		{label}
		<Icon name="ChevronDown" size={14} />
	</button>
	<div bind:this={list} class="listbox" role="menu" tabindex="-1" hidden={!open.current} style="position: absolute; z-index: 20; top: calc(100% + 4px); left: 0; min-width: 180px" onkeydown={pressKey} {@attach part(control, 'menu')}>
		{#each entries.current as entry (entry.key)}
			<MenuEntry {control} itemKey={entry.key} label={entry.label} />
		{/each}
	</div>
</div>
