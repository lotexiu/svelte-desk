<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Dialog } from '@lotexiu/typescript';
	import { focusTrap, layer, track, part, portal } from '@lotexiu/svelte';

	let { control, title, description, width = '360px', actions }: { control: Dialog; title: string; description?: string; width?: string; actions: Snippet } = $props();

	const open = $derived(track(() => control.value()));
</script>

{#if open.current}
	<div class="scrim" role="presentation" onpointerdown={(event) => event.target === event.currentTarget && control.interactOutside()} {@attach portal()} {@attach layer(control, control.value)} {@attach part(control, 'backdrop')}>
		<div class="card" tabindex="-1" role="alertdialog" style:width style="background: var(--surface); box-shadow: var(--window-shadow-active, 0 10px 30px rgba(0, 0, 0, 0.4)); outline: none" onkeydown={control.keydown} {@attach focusTrap()} {@attach part(control, 'content')}>
			<strong {@attach part(control, 'title')}>{title}</strong>
			{#if description !== undefined}
				<span class="muted small" {@attach part(control, 'description')}>{description}</span>
			{/if}
			<div class="row" style="justify-content: flex-end">{@render actions()}</div>
		</div>
	</div>
{/if}
