<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Popover } from '@lotexiu/typescript';
	import { floating, layer, track, outsidePointer, part, portal } from '@lotexiu/svelte';

	let {
		control,
		triggerName,
		triggerClass = 'btn',
		triggerLabel,
		children
	}: { control: Popover; triggerName?: string; triggerClass?: string; triggerLabel: Snippet; children: Snippet } = $props();

	let trigger: HTMLButtonElement | null = $state(null);
	const open = $derived(track(() => control.value()));
	const position = $derived(track(() => control.position()));
</script>

<button bind:this={trigger} type="button" class={triggerClass} aria-label={triggerName} title={triggerName} onclick={() => control.toggle()} onkeydown={control.keydown} {@attach part(control, 'trigger')}>{@render triggerLabel()}</button>
{#if open.current}
	<div class="popup" role="dialog" tabindex="-1" style:left="{position.current?.x ?? 0}px" style:top="{position.current?.y ?? 0}px" style:visibility={position.current === undefined ? 'hidden' : 'visible'} onkeydown={control.keydown} {@attach portal()} {@attach layer(control, control.value)} {@attach outsidePointer(() => control.interactOutside(), () => [trigger])} {@attach floating(control, trigger)} {@attach part(control, 'content')}>
		{@render children()}
	</div>
{/if}
