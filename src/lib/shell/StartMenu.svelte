<script lang="ts">
	import { Popover, StringUtils } from '@lotexiu/typescript';
	import { APP_BY_ID, appList } from '@lotexiu/atlas/apps/registry';
	import { openContextMenu } from '@lotexiu/atlas/core/context-menu';
	import { openAnotherWindow, openApp } from '@lotexiu/atlas/core/desk';
	import { anotherWindowActions } from '@lotexiu/atlas/shell/actions';
	import { lockScreen } from '@lotexiu/atlas/core/lock';
	import type { TPanelPosition } from '@lotexiu/atlas/core/panel';
	import { addShortcut } from '@lotexiu/atlas/core/shortcuts';
	import { CATEGORY_LABELS } from '@lotexiu/atlas/core/types';
	import type { TAppDefinition } from '@lotexiu/atlas/core/types';
	import { deskArea } from '@lotexiu/atlas/core/viewport';
	import { fromReactive, track } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';
	import Popup from '$lib/ui/Popover.svelte';

	const PLACEMENTS = { bottom: 'top-start', top: 'bottom-start', left: 'right-start', right: 'left-start' } as const;

	const normalize = (text: string) => StringUtils.noAccent(text).toLowerCase();

	let { position }: { position: TPanelPosition } = $props();

	let query = $state('');
	const apps = fromReactive(appList);
	const control = $derived(new Popover({ placement: PLACEMENTS[position], offset: 10 }));
	const opened = $derived(track(() => control.value()));
	const visible = $derived(
		apps.current.filter((app) => normalize(query).split(' ').every((word) => normalize(`${app.title} ${app.summary} ${CATEGORY_LABELS[app.category]}`).includes(word)))
	);
	const categories = $derived([...new Set(visible.map((app) => app.category))]);

	$effect(() => {
		if (!opened.current) query = '';
	});

	function launch(app: TAppDefinition) {
		control.hide();
		openApp(app);
	}

	function launchById(appIdentifier: string) {
		const app = APP_BY_ID.get(appIdentifier);
		if (app !== undefined) launch(app);
	}

	function openItemMenu(event: MouseEvent, app: TAppDefinition) {
		openContextMenu(event, [
			{ label: 'Abrir', run: () => launch(app) },
			...anotherWindowActions(app, () => {
				control.hide();
				openAnotherWindow(app);
			}),
			{ label: 'Adicionar à área de trabalho', run: () => addShortcut({ appId: app.id, label: app.title }, deskArea()) }
		]);
	}

	function focusOnMount(element: HTMLElement) {
		queueMicrotask(() => element.focus());
	}
</script>

<Popup {control} triggerName="Menu de aplicativos" triggerClass="btn start-button">
	{#snippet triggerLabel()}
		<Icon name="LayoutGrid" size={18} />
	{/snippet}
	<div class="start-menu">
		<input
			{@attach focusOnMount}
			class="field"
			placeholder="Buscar aplicativos"
			aria-label="Buscar aplicativos"
			value={query}
			oninput={(event) => (query = event.currentTarget.value)}
			onkeydown={(event) => event.key === 'Enter' && visible[0] !== undefined && launch(visible[0])}
		/>
		<div class="start-menu-list">
			{#each categories as category (category)}
				<div>
					<span class="small muted">{CATEGORY_LABELS[category]}</span>
					{#each visible.filter((app) => app.category === category) as app (app.id)}
						<button type="button" class="start-menu-item" onclick={() => launch(app)} oncontextmenu={(event) => openItemMenu(event, app)}>
							<Icon name={app.icon} size={18} />
							<span>{app.title}</span>
						</button>
					{/each}
				</div>
			{/each}
			{#if visible.length === 0}
				<p class="muted small">Nada encontrado.</p>
			{/if}
		</div>
		<div class="row">
			<button type="button" class="btn" data-size="small" onclick={() => launchById('configuracoes')}><Icon name="Settings" size={14} /> Configurações</button>
			<button type="button" class="btn" data-size="small" onclick={() => launchById('feedback')}><Icon name="MessageSquarePlus" size={14} /> Feedback</button>
			<button
				type="button"
				class="btn"
				data-size="small"
				onclick={() => {
					control.hide();
					lockScreen();
				}}
			>
				<Icon name="Lock" size={14} /> Bloquear
			</button>
		</div>
	</div>
</Popup>
