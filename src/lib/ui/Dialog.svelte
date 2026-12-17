<script lang="ts">
	import type { Snippet } from 'svelte';
	import { FocusUtils } from '@lotexiu/dom';
	import type { Dialog } from '@lotexiu/typescript';
	import { bindLayer, track, part, portal } from '$lib/reactive.svelte';

	let { control, title, description, actions }: { control: Dialog; title: string; description?: string; actions: Snippet } = $props();

	let panel: HTMLDivElement | null = $state(null);
	const open = $derived(track(() => control.value()));

	bindLayer(() => control, () => open.current);

	$effect(() => {
		if (panel === null) return;
		return FocusUtils.trap(panel);
	});
</script>

{#if open.current}
	<div class="scrim" role="presentation" onpointerdown={(event) => event.target === event.currentTarget && control.interactOutside()} {@attach portal()} {@attach part(control, 'backdrop')}>
		<div bind:this={panel} class="card" tabindex="-1" role="alertdialog" style="width: 360px; background: var(--surface); box-shadow: var(--window-shadow-active, 0 10px 30px rgba(0, 0, 0, 0.4)); outline: none" onkeydown={control.keydown} {@attach part(control, 'content')}>
			<strong {@attach part(control, 'title')}>{title}</strong>
			{#if description !== undefined}
				<span class="muted small" {@attach part(control, 'description')}>{description}</span>
			{/if}
			<div class="row" style="justify-content: flex-end">{@render actions()}</div>
		</div>
	</div>
{/if}
