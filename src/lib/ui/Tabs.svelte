<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Tabs } from '@lotexiu/typescript';
	import { track, part } from '$lib/reactive.svelte';
	import TabButton from './TabButton.svelte';

	let { control, label, children }: { control: Tabs<unknown, string>; label: string; children?: Snippet<[string]> } = $props();

	const entries = $derived(track(() => control.collection.entries()));
	const selected = $derived(track(() => control.selected()));
</script>

<div style="display: grid; gap: var(--gap); min-height: 0">
	<div class="tabs-list" role="tablist" tabindex="-1" aria-label={label} onkeydown={control.keydown} {@attach part(control, 'list')}>
		{#each entries.current as entry (entry.key)}
			<TabButton {control} tabKey={entry.key} label={entry.label} />
		{/each}
	</div>
	{#if children !== undefined && selected.current !== undefined}
		{#key selected.current}
			<div {@attach part(control, 'panel', selected.current)}>
				{@render children(selected.current)}
			</div>
		{/key}
	{/if}
</div>
