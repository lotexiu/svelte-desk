<script lang="ts">
	import type { TManagedWindow } from '@lotexiu/typescript';
	import { desk, windowDesk } from '@lotexiu/atlas/core/desk';
	import type { TAppWindowData } from '@lotexiu/atlas/core/types';
	import { track } from '@lotexiu/svelte';

	let { managed }: { managed: TManagedWindow<TAppWindowData> } = $props();

	const rectangle = $derived(track(() => managed.frame.value()));
	const windowState = $derived(track(() => managed.frame.state()));
	const gesture = $derived(track(() => managed.frame.gesture()));
	const layer = $derived(track(() => desk.layerOf(managed.id)));
	const active = $derived(track(() => windowDesk.active()?.id === managed.id));
	const placement = $derived(track(() => windowDesk.placementOf(managed.id)));
	const workspace = $derived(track(() => windowDesk.workspaceOf(managed.id)));
</script>

<tr style:font-weight={active.current ? 700 : 400}>
	<td class="mono">{managed.id}</td>
	<td><span class="badge" data-tone={windowState.current === 'normal' ? 'success' : 'warning'}>{windowState.current}</span></td>
	<td class="mono small">{Math.round(rectangle.current.x)}, {Math.round(rectangle.current.y)}</td>
	<td class="mono small">{Math.round(rectangle.current.width)} × {Math.round(rectangle.current.height)}</td>
	<td class="mono small">{layer.current}</td>
	<td class="mono small">{gesture.current ?? '—'}</td>
	<td class="mono small">{placement.current ?? '—'}</td>
	<td class="mono small">{workspace.current}</td>
	<td class="row" style="gap: 4px">
		<button class="btn" data-size="small" onclick={() => windowDesk.focus(managed.id)}>Focar</button>
		<button class="btn" data-size="small" onclick={() => managed.frame.toggleMaximize()}>Max</button>
		<button class="btn" data-size="small" data-kind="danger" onclick={() => desk.close(managed.id)}>Fechar</button>
	</td>
</tr>
