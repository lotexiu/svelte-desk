<script lang="ts">
	import { Checkbox, RadioGroup, Slider, Switch } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import CheckboxView from '$lib/ui/Checkbox.svelte';
	import PartsInspector from '$lib/ui/PartsInspector.svelte';
	import RadioGroupView from '$lib/ui/RadioGroup.svelte';
	import Showcase from '$lib/ui/Showcase.svelte';
	import SliderView from '$lib/ui/Slider.svelte';
	import SwitchView from '$lib/ui/Switch.svelte';

	const PLAN_LABELS: Readonly<Record<string, string>> = { basic: 'Básico', plus: 'Plus', pro: 'Pro' };

	const notifications = new Switch({ value: true });
	const terms = new Checkbox({ required: true });
	const plan = new RadioGroup<string, string>({ items: ['basic', 'plus', 'pro'], label: (key) => PLAN_LABELS[key], value: 'plus' });
	const volume = new Slider({ min: 0, max: 100, step: 5, largeStep: 20, value: 40, format: (value) => `${value}%` });
	const notificationsValue = fromReactive(notifications.value);
	const termsValue = fromReactive(terms.value);
	const planValue = fromReactive(plan.value);
</script>

<div class="grid">
	<Showcase title="Switch" summary="Liga e desliga. Espaço e Enter alternam; o estado vai para aria-checked.">
		<div class="row"><SwitchView control={notifications} label="Notificações" /><span>{notificationsValue.current ? 'Ligado' : 'Desligado'}</span></div>
		<button class="btn" data-size="small" onclick={() => notifications.set(true)}>forçar ligado por código</button>
		{#snippet inspector()}
			<PartsInspector title="valor: {notificationsValue.current}" value={notifications.value} parts={{ root: notifications.parts.root, thumb: notifications.parts.thumb }} />
		{/snippet}
	</Showcase>
	<Showcase title="Checkbox" summary="Marcado, desmarcado ou misto. Exigir marcação mostra aria-required.">
		<CheckboxView control={terms} label="Aceito os termos" />
		<button class="btn" data-size="small" onclick={() => terms.set('mixed')}>marcar como misto</button>
		{#snippet inspector()}
			<PartsInspector title="valor: {termsValue.current}" value={terms.value} parts={{ root: terms.parts.root }} />
		{/snippet}
	</Showcase>
	<Showcase title="RadioGroup" summary="Uma escolha entre várias; setas movem o foco e a seleção.">
		<RadioGroupView control={plan} label="Plano" />
		{#snippet inspector()}
			<PartsInspector title="valor: {planValue.current}" value={plan.value} parts={{ root: plan.parts.root }} />
		{/snippet}
	</Showcase>
	<Showcase title="Slider" summary="Setas, PageUp/PageDown, Home e End; o ponteiro arrasta a alça.">
		<SliderView control={volume} label="Volume" />
		{#snippet inspector()}
			<PartsInspector title="estado" value={volume.value} parts={{ root: volume.parts.root, thumb: volume.parts.thumb }} />
		{/snippet}
	</Showcase>
</div>
