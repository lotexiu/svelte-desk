<script lang="ts">
	import type { Menu } from '@lotexiu/typescript';
	import { track, part } from '$lib/reactive.svelte';

	let { control, itemKey, label }: { control: Menu<unknown, string>; itemKey: string; label: string } = $props();

	const disabled = $derived(track(() => control.parts.item(itemKey)['aria-disabled'] === 'true'));
</script>

<div class="option" role="menuitem" tabindex="-1" style="white-space: nowrap" style:opacity={disabled.current ? 0.45 : 1} onpointerenter={() => control.hover(itemKey)} onclick={() => control.activate(itemKey)} {@attach part(control, 'item', itemKey)}>{label}</div>
