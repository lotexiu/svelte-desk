<script lang="ts">
	import { contextMenu } from '@lotexiu/atlas/core/context-menu';
	import { fromReactive } from '@lotexiu/svelte';
	import OpenContextMenu from './OpenContextMenu.svelte';

	const openMenu = fromReactive(contextMenu);
</script>

{#if openMenu.current !== undefined}
	{#key `${openMenu.current.x}-${openMenu.current.y}-${openMenu.current.actions.length}`}
		<OpenContextMenu menuState={openMenu.current} />
	{/key}
{/if}
