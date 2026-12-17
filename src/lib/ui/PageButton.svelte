<script lang="ts">
	import type { Pagination } from '@lotexiu/typescript';
	import { track, part } from '$lib/reactive.svelte';

	let { control, page }: { control: Pagination; page: number } = $props();

	const current = $derived(track(() => control.parts.page(page)['aria-current'] === 'page'));
</script>

<button type="button" class="btn" data-size="small" data-kind={current.current ? 'primary' : undefined} onclick={() => control.goTo(page)} {@attach part(control, 'page', page)}>{page}</button>
