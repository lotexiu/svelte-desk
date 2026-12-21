<script lang="ts">
	import type { Tabs } from '@lotexiu/typescript';
	import { track, part } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';

	const MIDDLE_BUTTON = 1;

	let {
		control,
		tabKey,
		title,
		icon,
		closable,
		onclose
	}: {
		control: Tabs<unknown, string>;
		tabKey: string;
		title: string;
		icon: string;
		closable: boolean;
		onclose: () => void;
	} = $props();

	let button: HTMLButtonElement | null = $state(null);
	const active = $derived(track(() => control.navigation.active()));
	const selected = $derived(track(() => control.selected() === tabKey));

	$effect(() => {
		if (active.current === tabKey && button?.closest('[role="tablist"]')?.contains(document.activeElement)) button.focus();
	});

	function closeByMiddleClick(event: MouseEvent) {
		if (event.button === MIDDLE_BUTTON && closable) onclose();
	}
</script>

<div class="browser-tab" data-selected={selected.current ? '' : undefined} {title}>
	<button
		bind:this={button}
		type="button"
		class="browser-tab-button"
		role="tab"
		onclick={() => control.choose(tabKey)}
		onauxclick={closeByMiddleClick}
		{@attach part(control, 'tab', tabKey)}
	>
		<Icon name={icon} size={14} />
		<span>{title}</span>
	</button>
	{#if closable}
		<button type="button" class="browser-tab-close" tabindex="-1" aria-label="Fechar {title}" onclick={onclose}>
			<Icon name="X" size={12} />
		</button>
	{/if}
</div>
