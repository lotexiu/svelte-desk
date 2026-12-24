<script lang="ts">
	import { untrack } from 'svelte';
	import { createContextMenu, followContextMenu } from '@lotexiu/atlas/core/context-menu';
	import type { TContextMenuState } from '@lotexiu/atlas/core/context-menu';
	import ContextMenuLevel from './ContextMenuLevel.svelte';

	let { menuState }: { menuState: TContextMenuState } = $props();

	const opened = untrack(() => menuState);
	const control = createContextMenu(opened);

	$effect(() => {
		control.show();
		return followContextMenu(control, opened);
	});
</script>

<ContextMenuLevel menu={control} menuState={opened} />
