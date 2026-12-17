<script lang="ts">
	import { RadioGroup } from '@lotexiu/typescript';
	import { APP_BY_ID } from '$atlas/apps/registry';
	import { openContextMenu } from '$atlas/core/context-menu';
	import { currentWorkspace, desk, openApp, windowWorkspaces, windowsHere, WORKSPACES } from '$atlas/core/desk';
	import { PANEL_FLOAT_MARGIN, panelAlignment, panelAutoHide, panelFitContent, panelFloating, panelFrameRate, panelLabels, panelPosition, panelSize, panelThickness } from '$atlas/core/panel';
	import type { TPanelPosition } from '$atlas/core/panel';
	import { cycleEffect, EFFECT_CHOICE_BY_ID, mouseEffect } from '$atlas/effects/registry';
	import { deskTheme } from '$atlas/themes/engine';
	import { reactive } from '$lib/reactive.svelte';
	import Icon from '$lib/ui/Icon.svelte';
	import RadioGroupView from '$lib/ui/RadioGroup.svelte';
	import ClockPopup from './ClockPopup.svelte';
	import FrameRate from './FrameRate.svelte';
	import NotificationBell from './NotificationBell.svelte';
	import StartMenu from './StartMenu.svelte';
	import TaskButton from './TaskButton.svelte';

	function openById(appIdentifier: string) {
		const app = APP_BY_ID.get(appIdentifier);
		if (app !== undefined) openApp(app);
	}

	function showDesktop() {
		const windows = windowsHere();
		const anyVisible = windows.some((managed) => managed.frame.state() !== 'minimized');
		for (const managed of windows) {
			if (anyVisible) managed.frame.minimize();
			else managed.frame.restore();
		}
	}

	const windows = reactive(desk.windows);
	const active = reactive(desk.active);
	const mode = reactive(deskTheme.mode);
	const effect = reactive(mouseEffect);
	const rawPosition = reactive(panelPosition);
	const size = reactive(panelSize);
	const floating = reactive(panelFloating);
	const fitContent = reactive(panelFitContent);
	const autoHide = reactive(panelAutoHide);
	const alignment = reactive(panelAlignment);
	const labels = reactive(panelLabels);
	const showFrameRate = reactive(panelFrameRate);
	const workspace = reactive(currentWorkspace);
	const assignments = reactive(windowWorkspaces);
	const pager = new RadioGroup<string, string>({ items: WORKSPACES, label: (key) => key, value: currentWorkspace });

	const position = $derived(rawPosition.current as TPanelPosition);
	const vertical = $derived(position === 'left' || position === 'right');
	const thickness = $derived(panelThickness(position, size.current));
	const visibleWindows = $derived(windows.current.filter((managed) => (assignments.current.get(managed.id) ?? WORKSPACES[0]) === workspace.current).sort((left, right) => left.id.localeCompare(right.id)));
	const effectTitle = $derived(`Efeito do mouse: ${EFFECT_CHOICE_BY_ID.get(effect.current)?.label ?? 'nenhum'}`);

	function openPanelMenu(event: MouseEvent) {
		openContextMenu(event, [
			{ label: 'Configurar painel…', run: () => openById('configuracoes') },
			{ label: 'Mostrar a área de trabalho', run: showDesktop },
			{ label: floating.current ? 'Encostar na borda' : 'Deixar flutuante', run: () => panelFloating.set(!floating.current) },
			{ label: alignment.current === 'center' ? 'Alinhar ao início' : 'Centralizar', run: () => panelAlignment.set(alignment.current === 'center' ? 'start' : 'center') },
			{ label: autoHide.current ? 'Sempre visível' : 'Ocultar automaticamente', run: () => panelAutoHide.set(!autoHide.current) },
			{ label: 'Monitor de recursos', run: () => openById('monitor') }
		]);
	}
</script>

<footer
	class="taskbar"
	role="toolbar"
	tabindex="-1"
	aria-label="Barra de tarefas"
	data-position={position}
	data-floating={floating.current ? '' : undefined}
	data-fit={fitContent.current ? '' : undefined}
	data-autohide={autoHide.current ? '' : undefined}
	data-align={alignment.current}
	style:width={vertical ? `${thickness}px` : undefined}
	style:height={vertical ? undefined : `${thickness}px`}
	style:--panel-margin="{floating.current ? PANEL_FLOAT_MARGIN : 0}px"
	oncontextmenu={openPanelMenu}
>
	<div class="taskbar-content">
		<StartMenu {position} />
		<div class="taskbar-tasks">
			{#each visibleWindows as managed (managed.id)}
				<TaskButton {managed} active={active.current?.id === managed.id} showLabel={labels.current && !vertical} />
			{/each}
		</div>
		<div class="taskbar-tray">
			<div class="taskbar-workspaces" title="Áreas de trabalho">
				<RadioGroupView control={pager} label="Áreas de trabalho" />
			</div>
			{#if showFrameRate.current}
				<FrameRate />
			{/if}
			<button type="button" class="btn" data-icon aria-label="Trocar efeito do mouse" title={effectTitle} data-kind={effect.current === 'none' ? undefined : 'primary'} onclick={cycleEffect}><Icon name="Sparkles" /></button>
			<button type="button" class="btn" data-icon aria-label="Abrir temas" title="Temas" onclick={() => openById('temas')}><Icon name="Palette" /></button>
			<button type="button" class="btn" data-icon aria-label={mode.current === 'dark' ? 'Usar modo claro' : 'Usar modo escuro'} title="Claro / escuro" onclick={() => deskTheme.mode.set(mode.current === 'dark' ? 'light' : 'dark')}>
				<Icon name={mode.current === 'dark' ? 'Sun' : 'Moon'} />
			</button>
			<NotificationBell {position} />
			<ClockPopup {position} />
			<button type="button" class="btn" data-icon aria-label="Mostrar a área de trabalho" title="Mostrar a área de trabalho" onclick={showDesktop}><Icon name="Monitor" /></button>
		</div>
	</div>
</footer>
