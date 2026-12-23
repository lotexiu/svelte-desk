<script lang="ts">
	import type { Component } from 'svelte';
	import type { TManagedWindow, TResizeDirection } from '@lotexiu/typescript';
	import { openHelpTopic } from '@lotexiu/atlas/apps/help/state';
	import { currentWorkspace, desk, workspaceOf } from '@lotexiu/atlas/core/desk';
	import { liveBlurLimit } from '@lotexiu/atlas/core/quality';
	import { observeWindowUpdates } from '@lotexiu/atlas/core/window-updates';
	import type { TAppWindowData } from '@lotexiu/atlas/core/types';
	import { glassRefracts } from '@lotexiu/atlas/themes/glass/support';
	import { frameMarkup } from '@lotexiu/atlas/themes/backdrops';
	import { deskTheme } from '@lotexiu/atlas/themes/engine';
	import type { TStyleInfo } from '@lotexiu/atlas/themes/types';
	import { APP_COMPONENTS } from '$lib/apps/app-components';
	import PendingApp from '$lib/apps/PendingApp.svelte';
	import UserAppWindow from '$lib/apps/criador/UserAppWindow.svelte';
	import Icon from '$lib/ui/Icon.svelte';
	import { track, part, fromReactive, windowFrame } from '@lotexiu/svelte';
	import GlassRim from './GlassRim.svelte';
	import WindowInfo from './WindowInfo.svelte';

	const DIRECTIONS: readonly TResizeDirection[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];

	let { managed }: { managed: TManagedWindow<TAppWindowData> } = $props();

	let showInfo = $state(false);

	const app = $derived(managed.data.app);
	const Content: Component<any> = $derived(
		APP_COMPONENTS.get(app.id) ?? (app.category === 'meus' ? UserAppWindow : PendingApp)
	);
	const rectangle = $derived(track(() => managed.frame.frame()));
	const windowState = $derived(track(() => managed.frame.state()));
	const active = $derived(track(() => desk.active()?.id === managed.id));
	const layer = $derived(track(() => desk.layerOf(managed.id)));
	const windowsAbove = $derived(
		track(
			() =>
				desk
					.windows()
					.filter(
						(other) =>
							other.id !== managed.id &&
							other.frame.state() !== 'minimized' &&
							workspaceOf(other.id) === currentWorkspace() &&
							desk.layerOf(other.id) > desk.layerOf(managed.id)
					).length
		)
	);
	const away = $derived(track(() => workspaceOf(managed.id) !== currentWorkspace()));
	const liveLimit = fromReactive(liveBlurLimit);
	const info = fromReactive(deskTheme.components);
	const adjustments = fromReactive(deskTheme.activeAdjustments);
	const styleName = fromReactive(deskTheme.style);

	const maximized = $derived(windowState.current === 'maximized');
	const live = $derived(windowsAbove.current < liveLimit.current);
	const frameIdentifier = $derived((info.current as TStyleInfo).frame);
	const frameHtml = $derived(
		frameIdentifier === undefined
			? undefined
			: frameMarkup(frameIdentifier, rectangle.current.width, rectangle.current.height, managed.id)
	);
	const refracting = $derived(
		glassRefracts &&
			styleName.current.name === 'glass' &&
			adjustments.current.refraction !== false &&
			windowState.current === 'normal' &&
			live &&
			!away.current
	);

	function focusWindow() {
		if (!active.current) desk.focus(managed.id);
	}

	function toggleMaximizeFromTitle(event: MouseEvent) {
		if ((event.target as Element).closest('button') === null) managed.frame.toggleMaximize();
	}
</script>

{#if refracting}
	<GlassRim
		windowId={managed.id}
		x={rectangle.current.x}
		y={rectangle.current.y}
		width={rectangle.current.width}
		height={rectangle.current.height}
		layer={layer.current}
	/>
{/if}
<section
	class="window"
	data-active={active.current ? '' : undefined}
	data-away={away.current ? '' : undefined}
	data-lod={live ? 'live' : 'flat'}
	data-framed={frameIdentifier === undefined ? undefined : ''}
	style:translate="{rectangle.current.x}px {rectangle.current.y}px"
	style:width="{rectangle.current.width}px"
	style:height="{rectangle.current.height}px"
	style:z-index={layer.current + 1}
	onpointerdown={focusWindow}
	{@attach part(managed.frame, 'root')}
	{@attach windowFrame(managed.frame)}
>
	{#if frameHtml !== undefined}
		<div style="display: contents">{@html frameHtml}</div>
	{/if}
	<i class="window-sheen" aria-hidden="true"></i>
	<header
		class="titlebar"
		role="presentation"
		ondblclick={toggleMaximizeFromTitle}
		{@attach part(managed.frame, 'titlebar')}
	>
		<span class="window-title" {@attach part(managed.frame, 'title')}>
			<Icon name={app.icon} size={16} />
			{app.title}
		</span>
		<span class="window-buttons">
			<button
				class="window-button"
				aria-label="O que esta janela usa"
				title="O que esta janela usa"
				aria-pressed={showInfo}
				onclick={() => (showInfo = !showInfo)}><Icon name="Info" size={14} /></button
			>
			<button
				class="window-button"
				aria-label="Ajuda desta janela"
				title="Ajuda desta janela"
				onclick={() => openHelpTopic(app.helpTopic)}><Icon name="CircleHelp" size={14} /></button
			>
			<button
				class="window-button"
				aria-label="Minimizar"
				title="Minimizar"
				onclick={() => managed.frame.minimize()}><Icon name="Minus" size={14} /></button
			>
			<button
				class="window-button"
				aria-label={maximized ? 'Restaurar' : 'Maximizar'}
				title={maximized ? 'Restaurar' : 'Maximizar'}
				onclick={() => managed.frame.toggleMaximize()}
			>
				<Icon name={maximized ? 'SquareStack' : 'Square'} size={14} />
			</button>
			<button
				class="window-button"
				data-kind="close"
				aria-label="Fechar"
				title="Fechar"
				onclick={() => desk.close(managed.id)}><Icon name="X" size={14} /></button
			>
		</span>
	</header>
	<div class="window-body" {@attach (element) => observeWindowUpdates(element, app.id)}>
		<Content appId={app.id} />
	</div>
	{#if showInfo}
		<WindowInfo {app} />
	{/if}
	{#each DIRECTIONS as direction (direction)}
		<i {@attach part(managed.frame, 'handle', direction)}></i>
	{/each}
</section>
