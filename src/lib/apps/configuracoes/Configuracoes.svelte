<script lang="ts">
	import { RadioGroup, Slider, Switch, writable } from '@lotexiu/typescript';
	import { doNotDisturb, notify } from '@lotexiu/atlas/core/notifications';
	import { CURSOR_CHOICES, cursorChoice, PANEL_ALIGNMENTS, PANEL_POSITIONS, PANEL_SIZE, panelAlignment, panelAutoHide, panelFitContent, panelFloating, panelFrameRate, panelLabels, panelPosition, panelSize } from '@lotexiu/atlas/core/panel';
	import { alignShortcuts, ICON_FLOWS, ICON_SIZE_KEYS, restoreDefaultShortcuts, shortcutFlow, shortcutIconSize, shortcutSnap } from '@lotexiu/atlas/core/shortcuts';
	import type { TIconFlow, TIconSize } from '@lotexiu/atlas/core/shortcuts';
	import { deskArea } from '@lotexiu/atlas/core/viewport';
	import { revealSettingsTarget } from '@lotexiu/atlas/shell/actions';
	import { reopenWindows } from '@lotexiu/atlas/shell/session';
	import { soundsEnabled } from '@lotexiu/atlas/core/sounds';
	import Icon from '$lib/ui/Icon.svelte';
	import PageHeader from '$lib/ui/PageHeader.svelte';
	import RadioGroupView from '$lib/ui/RadioGroup.svelte';
	import SliderView from '$lib/ui/Slider.svelte';
	import SwitchView from '$lib/ui/Switch.svelte';
	import AccountCard from './AccountCard.svelte';
	import BackdropCard from './BackdropCard.svelte';
	import EnergyCard from './EnergyCard.svelte';
	import ResetCard from './ResetCard.svelte';
	import Setting from './Setting.svelte';

	const LABELS: Readonly<Record<string, string>> = { bottom: 'Embaixo', top: 'Em cima', left: 'Esquerda', right: 'Direita', start: 'Início', center: 'Centro', default: 'Do sistema', neon: 'Neon', pixel: 'Pixel', large: 'Grande', small: 'Pequeno', medium: 'Médio', columns: 'Em colunas', rows: 'Em linhas' };

	const labelOf = (key: string) => LABELS[key];

	const position = new RadioGroup<string, string>({ items: PANEL_POSITIONS, label: labelOf, value: panelPosition });
	const alignment = new RadioGroup<string, string>({ items: PANEL_ALIGNMENTS, label: labelOf, value: panelAlignment });
	const cursor = new RadioGroup<string, string>({ items: CURSOR_CHOICES, label: labelOf, value: cursorChoice });
	const size = new Slider({ min: PANEL_SIZE.MINIMUM, max: PANEL_SIZE.MAXIMUM, step: 2, value: panelSize, format: (value) => `${value}px` });
	const floating = new Switch({ value: panelFloating });
	const fitContent = new Switch({ value: panelFitContent });
	const autoHide = new Switch({ value: panelAutoHide });
	const labels = new Switch({ value: panelLabels });
	const frameRate = new Switch({ value: panelFrameRate });
	const sounds = new Switch({ value: soundsEnabled });
	const silence = new Switch({ value: doNotDisturb });
	const iconSize = new RadioGroup<string, string>({ items: ICON_SIZE_KEYS, label: labelOf, value: writable<string | undefined>(() => shortcutIconSize(), (value) => shortcutIconSize.set(value as TIconSize)) });
	const iconFlow = new RadioGroup<string, string>({ items: ICON_FLOWS, label: labelOf, value: writable<string | undefined>(() => shortcutFlow(), (value) => shortcutFlow.set(value as TIconFlow)) });
	const reopen = new Switch({ value: reopenWindows });
	const snap = new Switch({ value: shortcutSnap });
</script>

<div class="page" {@attach (page: HTMLElement) => revealSettingsTarget(page)}>
	<PageHeader title="Configurações" summary="Cada opção é um signal guardado no navegador; os controles headless escrevem direto nele e a mesa reage." />
	<div class="settings-columns">
	<AccountCard />
	<EnergyCard />
		<BackdropCard />
	<div class="card" data-settings="panel">
		<h3>Painel</h3>
		<Setting label="Posição"><RadioGroupView control={position} label="Posição do painel" /></Setting>
		<Setting label="Alinhamento"><RadioGroupView control={alignment} label="Alinhamento do painel" /></Setting>
		<Setting label="Altura ou largura"><SliderView control={size} label="Altura ou largura do painel" /></Setting>
		<Setting label="Flutuante"><SwitchView control={floating} label="Painel flutuante" /></Setting>
		<Setting label="Largura só do conteúdo"><SwitchView control={fitContent} label="Largura só do conteúdo" /></Setting>
		<Setting label="Ocultar automaticamente"><SwitchView control={autoHide} label="Ocultar automaticamente" /></Setting>
		<Setting label="Nome nas tarefas"><SwitchView control={labels} label="Nome nas tarefas" /></Setting>
		<Setting label="Mostrar fps"><SwitchView control={frameRate} label="Mostrar fps" /></Setting>
	</div>
	<div class="card">
		<h3>Área de trabalho</h3>
		<Setting label="Tamanho dos ícones"><RadioGroupView control={iconSize} label="Tamanho dos ícones" /></Setting>
		<Setting label="Organizar"><RadioGroupView control={iconFlow} label="Organizar atalhos" /></Setting>
		<Setting label="Alinhar à grade"><SwitchView control={snap} label="Alinhar à grade" /></Setting>
		<p class="muted small">Nos atalhos: setas mudam a seleção (Shift soma), Enter abre, Delete remove, F2 renomeia, Ctrl+A seleciona todos e Esc limpa.</p>
		<div class="row"><button type="button" class="btn" onclick={() => alignShortcuts(deskArea())}>Alinhar agora</button></div>
	</div>
	<div class="card">
		<h3>Cursor</h3>
		<RadioGroupView control={cursor} label="Cursor" />
	</div>
	<div class="card">
		<h3>Sons e notificações</h3>
		<Setting label="Sons do sistema"><SwitchView control={sounds} label="Sons do sistema" /></Setting>
		<Setting label="Não perturbe"><SwitchView control={silence} label="Não perturbe" /></Setting>
		<div class="row">
			<button type="button" class="btn" onclick={() => notify('Teste', 'É assim que uma notificação aparece.')}><Icon name="Bell" /> Testar notificação</button>
		</div>
	</div>
	<div class="card">
		<h3>Sessão</h3>
		<Setting label="Reabrir janelas"><SwitchView control={reopen} label="Reabrir as janelas ao voltar" /></Setting>
		<p class="muted small">Guarda posição, tamanho e área das janelas; o conteúdo delas não.</p>
		<div class="row">
			<button type="button" class="btn" onclick={restoreDefaultShortcuts}>Restaurar atalhos padrão</button>
		</div>
	</div>
	<ResetCard />
	</div>
</div>
