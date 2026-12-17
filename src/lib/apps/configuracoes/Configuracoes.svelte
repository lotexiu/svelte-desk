<script lang="ts">
	import { RadioGroup, Slider, Switch } from '@lotexiu/typescript';
	import { lockScreen } from '$atlas/core/lock';
	import { doNotDisturb, notify } from '$atlas/core/notifications';
	import { CURSOR_CHOICES, cursorChoice, PANEL_ALIGNMENTS, PANEL_POSITIONS, PANEL_SIZE, panelAlignment, panelAutoHide, panelFitContent, panelFloating, panelFrameRate, panelLabels, panelPosition, panelSize } from '$atlas/core/panel';
	import { restoreDefaultShortcuts } from '$atlas/core/shortcuts';
	import { soundsEnabled } from '$atlas/core/sounds';
	import Icon from '$lib/ui/Icon.svelte';
	import PageHeader from '$lib/ui/PageHeader.svelte';
	import RadioGroupView from '$lib/ui/RadioGroup.svelte';
	import SliderView from '$lib/ui/Slider.svelte';
	import SwitchView from '$lib/ui/Switch.svelte';
	import Setting from './Setting.svelte';

	const LABELS: Readonly<Record<string, string>> = { bottom: 'Embaixo', top: 'Em cima', left: 'Esquerda', right: 'Direita', start: 'Início', center: 'Centro', default: 'Do sistema', neon: 'Neon', pixel: 'Pixel', large: 'Grande' };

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
</script>

<div class="page">
	<PageHeader title="Configurações" summary="Cada opção é um signal guardado no navegador; os controles headless escrevem direto nele e a mesa reage." />
	<div class="card">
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
		<div class="row">
			<button type="button" class="btn" onclick={lockScreen}><Icon name="Lock" /> Bloquear tela</button>
			<button type="button" class="btn" onclick={restoreDefaultShortcuts}>Restaurar atalhos padrão</button>
		</div>
	</div>
</div>
