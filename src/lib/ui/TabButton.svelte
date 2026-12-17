<script lang="ts">
	import type { Tabs } from '@lotexiu/typescript';
	import { track, part } from '$lib/reactive.svelte';

	let { control, tabKey, label }: { control: Tabs<unknown, string>; tabKey: string; label: string } = $props();

	let button: HTMLButtonElement | null = $state(null);
	const active = $derived(track(() => control.navigation.active()));

	$effect(() => {
		if (active.current === tabKey && button?.parentElement?.contains(document.activeElement)) button.focus();
	});
</script>

<button bind:this={button} class="tab" role="tab" onclick={() => control.choose(tabKey)} {@attach part(control, 'tab', tabKey)}>{label}</button>
