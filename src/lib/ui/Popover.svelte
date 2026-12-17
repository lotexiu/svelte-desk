<script lang="ts">
	import type { Snippet } from 'svelte';
	import { FloatingUtils } from '@lotexiu/dom';
	import type { Popover } from '@lotexiu/typescript';
	import { bindLayer, track, outsidePointer, part, portal } from '$lib/reactive.svelte';

	let {
		control,
		triggerName,
		triggerClass = 'btn',
		triggerLabel,
		children
	}: { control: Popover; triggerName?: string; triggerClass?: string; triggerLabel: Snippet; children: Snippet } = $props();

	let trigger: HTMLButtonElement | null = $state(null);
	let content: HTMLDivElement | null = $state(null);
	const open = $derived(track(() => control.value()));
	const position = $derived(track(() => control.position()));

	bindLayer(() => control, () => open.current);
	outsidePointer(() => [trigger, content], () => control.interactOutside(), () => open.current);

	$effect(() => {
		if (!open.current || trigger === null || content === null) return;
		return FloatingUtils.follow(control, trigger, content);
	});
</script>

<button bind:this={trigger} type="button" class={triggerClass} aria-label={triggerName} title={triggerName} onclick={() => control.toggle()} {@attach part(control, 'trigger')}>{@render triggerLabel()}</button>
{#if open.current}
	<div bind:this={content} class="popup" role="dialog" tabindex="-1" style:left="{position.current?.x ?? 0}px" style:top="{position.current?.y ?? 0}px" style:visibility={position.current === undefined ? 'hidden' : 'visible'} onkeydown={control.keydown} {@attach portal()} {@attach part(control, 'content')}>
		{@render children()}
	</div>
{/if}
