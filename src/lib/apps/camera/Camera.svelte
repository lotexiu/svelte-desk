<script lang="ts">
	import { RadioGroup } from '@lotexiu/typescript';
	import { openEntry } from '@lotexiu/atlas/apps/arquivos/open';
	import { CAMERA_FILTER_IDS, CAMERA_FILTERS, CAMERA_TIMER_LABELS, CAMERA_TIMERS, cameraCountdown, cameraFilter, cameraFlashing, cameraMirror, cameraProblem, cameraState, cameraTimer, lastPhoto, mountCamera, startCamera, startScene, stopCamera, takePhoto } from '@lotexiu/atlas/apps/camera/session';
	import { fromReactive } from '@lotexiu/svelte';
	import FileThumb from '$lib/ui/FileThumb.svelte';
	import Icon from '$lib/ui/Icon.svelte';
	import RadioGroupView from '$lib/ui/RadioGroup.svelte';

	const filters = new RadioGroup<string, string>({ items: CAMERA_FILTER_IDS, label: (identifier) => CAMERA_FILTERS.find((filter) => filter.id === identifier)?.label ?? identifier, value: cameraFilter });
	const timers = new RadioGroup<string, string>({ items: CAMERA_TIMERS, label: (key) => CAMERA_TIMER_LABELS[key], value: cameraTimer });
	const cameraStage = fromReactive(cameraState);
	const problem = fromReactive(cameraProblem);
	const countdown = fromReactive(cameraCountdown);
	const flashing = fromReactive(cameraFlashing);
	const mirror = fromReactive(cameraMirror);
	const photo = fromReactive(lastPhoto);

	const running = $derived(cameraStage.current === 'live' || cameraStage.current === 'scene');
	const shutterLabel = $derived(countdown.current > 0 ? 'Cancelar' : 'Tirar foto');
</script>

<div class="camera">
	<div class="camera-stage">
		<canvas hidden={!running} aria-label="Imagem da câmera" {@attach (element) => mountCamera(element)}></canvas>
		{#if !running}
			<div class="camera-welcome">
				<Icon name="Camera" size={46} />
				<p>{problem.current ?? 'A imagem fica só neste navegador: nada é enviado.'}</p>
				<div class="row" style="justify-content: center">
					<button type="button" class="btn" data-kind="primary" disabled={cameraStage.current === 'starting'} onclick={() => startCamera()}>{cameraStage.current === 'starting' ? 'Esperando a permissão…' : 'Ligar a câmera'}</button>
					<button type="button" class="btn" onclick={() => startScene()}>Usar uma cena de mentira</button>
				</div>
			</div>
		{/if}
		{#if countdown.current > 0}
			<span class="camera-count" role="timer">{countdown.current}</span>
		{/if}
		{#if flashing.current}
			<span class="camera-flash"></span>
		{/if}
	</div>
	<div class="camera-panel">
		<div class="row" style="justify-content: center"><RadioGroupView control={filters} label="Filtro" /></div>
		<div class="camera-main">
			<div class="row">
				<RadioGroupView control={timers} label="Temporizador" />
				<button type="button" class="btn" data-size="small" data-icon aria-label="Espelhar" title="Espelhar" aria-pressed={mirror.current} data-kind={mirror.current ? 'primary' : undefined} onclick={() => cameraMirror.set(!mirror.current)}><Icon name="FlipHorizontal2" /></button>
			</div>
			<button type="button" class="camera-shutter" aria-label={shutterLabel} title={shutterLabel} disabled={!running} onclick={() => takePhoto()}></button>
			<div class="row">
				{#if running}
					<button type="button" class="btn" data-size="small" onclick={() => stopCamera()}><Icon name="Power" size={14} /> Parar</button>
				{/if}
				{#if photo.current !== undefined}
					{@const last = photo.current}
					<button type="button" class="camera-last" aria-label="Ver a última foto" title={last.name} onclick={() => openEntry(last.id)}><FileThumb entry={last} iconSize={22} /></button>
				{/if}
			</div>
		</div>
	</div>
</div>
