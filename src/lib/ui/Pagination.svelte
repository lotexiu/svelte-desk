<script lang="ts">
	import type { Pagination } from '@lotexiu/typescript';
	import { track, part } from '$lib/reactive.svelte';
	import Icon from './Icon.svelte';
	import PageButton from './PageButton.svelte';

	let { control, label }: { control: Pagination; label: string } = $props();

	const items = $derived(track(() => control.items()));
</script>

<nav class="row" style="gap: 4px" aria-label={label}>
	<button type="button" class="btn" data-size="small" aria-label="Página anterior" onclick={() => control.previous()} {@attach part(control, 'previous')}><Icon name="ChevronLeft" size={14} /></button>
	{#each items.current as item, position (position)}
		{#if item.type === 'page'}
			<PageButton {control} page={item.page} />
		{:else}
			<span class="muted">…</span>
		{/if}
	{/each}
	<button type="button" class="btn" data-size="small" aria-label="Próxima página" onclick={() => control.next()} {@attach part(control, 'next')}><Icon name="ChevronRight" size={14} /></button>
</nav>
