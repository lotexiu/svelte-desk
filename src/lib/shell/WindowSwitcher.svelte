<script lang="ts">
	import { windowSwitcher } from '@lotexiu/atlas/core/desk';
	import { focusWindow } from '@lotexiu/atlas/shell/window-element';
	import { fromReactive } from '@lotexiu/svelte';
	import WindowCard from '$lib/ui/WindowCard.svelte';

	const windows = fromReactive(windowSwitcher.windows);
	const chosenId = fromReactive(windowSwitcher.chosenId);
	const chosenTitle = $derived(windows.current.find((managed) => managed.id === chosenId.current)?.data.app.title);

	function choose(id: string) {
		windowSwitcher.cancel();
		focusWindow(id);
	}
</script>

{#if windows.current.length > 0}
	<div class="window-switcher" role="group" aria-label="Alternar janela">
		{#each windows.current as managed (managed.id)}
			<WindowCard {managed} chosen={managed.id === chosenId.current} choose={() => choose(managed.id)} />
		{/each}
		<span class="visually-hidden" role="status">{chosenTitle}</span>
	</div>
{/if}
