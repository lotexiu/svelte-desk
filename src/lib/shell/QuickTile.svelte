<script lang="ts">
	import type { TQuickTile } from '@lotexiu/atlas/shell/quick-tiles';
	import { track } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';

	let { tile }: { tile: TQuickTile } = $props();

	const pressed = $derived(track(() => tile.pressed()));
</script>

<button type="button" class="quick-tile" aria-pressed={pressed.current} onclick={() => tile.run()}><Icon name={tile.icon} size={18} /> {tile.label}</button>
