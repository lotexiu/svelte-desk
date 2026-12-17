<script lang="ts">
	import { contextMenu } from '$atlas/core/context-menu';
	import { reactive } from '$lib/reactive.svelte';
	import OpenContextMenu from './OpenContextMenu.svelte';

	const openMenu = reactive(contextMenu);
</script>

{#if openMenu.current !== undefined}
	{#key `${openMenu.current.x}-${openMenu.current.y}-${openMenu.current.actions.length}`}
		<OpenContextMenu menuState={openMenu.current} />
	{/key}
{/if}
