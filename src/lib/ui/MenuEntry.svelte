<script lang="ts" generics="TItem">
	import type { Menu } from '@lotexiu/typescript';
	import { track, part } from '@lotexiu/svelte';

	let { control, itemKey, label, separated = false }: { control: Menu<TItem, string>; itemKey: string; label: string; separated?: boolean } = $props();

	const disabled = $derived(track(() => control.parts.item(itemKey)['aria-disabled'] === 'true'));
</script>

{#if separated}
	<div role="separator" class="menu-separator"></div>
{/if}
<div class="option" role="menuitem" tabindex="-1" style="white-space: nowrap" style:opacity={disabled.current ? 0.45 : 1} onpointerenter={() => control.hover(itemKey)} onclick={() => control.activate(itemKey)} {@attach part(control, 'item', itemKey)}>{label}</div>
