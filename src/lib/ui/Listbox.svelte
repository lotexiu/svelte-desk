<script lang="ts">
	import type { Listbox } from '@lotexiu/typescript';
	import { track, part } from '$lib/reactive.svelte';
	import ChoiceOption from './ChoiceOption.svelte';

	let { control, label }: { control: Listbox<unknown, string>; label: string } = $props();

	let root: HTMLDivElement | null = $state(null);
	const entries = $derived(track(() => control.collection.entries()));

	function press(key: string, event: MouseEvent) {
		root?.focus();
		control.press(key, { extend: event.shiftKey });
	}
</script>

<div bind:this={root} class="listbox" role="listbox" tabindex="-1" aria-label={label} style="width: 100%" onkeydown={control.keydown} {@attach part(control, 'root')}>
	{#if entries.current.length === 0}
		<span class="muted small" style="padding: 8px">Nada por aqui.</span>
	{/if}
	{#each entries.current as entry (entry.key)}
		<ChoiceOption {control} optionKey={entry.key} label={entry.label} onchoose={(event) => press(entry.key, event)} />
	{/each}
</div>
