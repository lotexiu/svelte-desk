<script lang="ts">
	import { PanZoom, Random, Slider } from '@lotexiu/typescript';
	import { fromReactive, panZoom, part } from '@lotexiu/svelte';
	import { MAP_HEIGHT, MAP_WIDTH, drawTerrain } from '@lotexiu/atlas/apps/visualizador/terrain';
	import Icon from '$lib/ui/Icon.svelte';
	import SliderView from '$lib/ui/Slider.svelte';
	import Minimap from './Minimap.svelte';
	import { createTerrainRequester } from '@lotexiu/atlas/apps/visualizador/terrain-client';
	import { whenElementFirstVisible } from '@lotexiu/atlas/ui/while-visible';

	const PLACE_NAMES = ['Aurora', 'Brisa', 'Cânion', 'Delta', 'Eclipse', 'Faro', 'Geleira', 'Horizonte', 'Ilhota', 'Jardim', 'Karst', 'Lago', 'Mirante', 'Névoa', 'Oásis', 'Pico'];
	const PLACE_COUNT = 16;
	const ZOOM_CENTER_FALLBACK = { x: 300, y: 200 };
	const REPAINT_DELAY = 180;

	const view = new PanZoom({ minimumScale: 0.2, maximumScale: 8 });
	const seed = new Slider({ min: 1, max: 30, step: 1, value: 5 });
	const requestTerrain = createTerrainRequester();
	const seedValue = fromReactive(seed.value);
	const transform = fromReactive(view.value);
	const viewport = fromReactive(view.viewportSize);
	let viewportElement: HTMLDivElement | null = $state(null);
	let canvas: HTMLCanvasElement | null = $state(null);
	let source: HTMLCanvasElement | null = $state(null);

	const places = $derived.by(() => {
		const random = new Random(seedValue.current);
		return PLACE_NAMES.slice(0, PLACE_COUNT).map((name) => ({ name, x: random.int(60, MAP_WIDTH - 60), y: random.int(60, MAP_HEIGHT - 60) }));
	});

	function fitMap() {
		if (viewportElement !== null) view.fit({ width: MAP_WIDTH, height: MAP_HEIGHT }, { width: viewportElement.clientWidth, height: viewportElement.clientHeight });
	}

	$effect(() => {
		const currentSeed = seedValue.current;
		let discarded = false;
		const timer = setTimeout(async () => {
			const pixels = await requestTerrain(currentSeed);
			if (discarded || pixels === null || canvas === null) return;
			drawTerrain(canvas, pixels);
			source = canvas;
		}, REPAINT_DELAY);
		return () => {
			discarded = true;
			clearTimeout(timer);
		};
	});

	$effect(() => {
		if (viewportElement !== null) return whenElementFirstVisible(viewportElement, fitMap);
	});

	function zoomFromCenter(factor: number) {
		const center = viewport.current === undefined ? ZOOM_CENTER_FALLBACK : { x: viewport.current.width / 2, y: viewport.current.height / 2 };
		view.zoomAt(factor, center);
	}
</script>

<div style="display: grid; grid-template-rows: auto 1fr; height: 100%">
	<div class="page" style="padding-bottom: 0">
		<div class="row">
			<div class="grow">
				<h1>Visualizador</h1>
				<p class="muted small">Roda do mouse dá zoom no ponto sob o cursor, arrastar move, setas e + − 0 1 funcionam com o foco aqui. O PanZoom só guarda a posição e a escala.</p>
			</div>
			<span class="badge">{Math.round(transform.current.scale * 100)}%</span>
		</div>
		<div class="row">
			<button class="btn" data-size="small" data-icon onclick={() => zoomFromCenter(view.stepFactor)} aria-label="Aproximar"><Icon name="Plus" size={16} /></button>
			<button class="btn" data-size="small" data-icon onclick={() => zoomFromCenter(1 / view.stepFactor)} aria-label="Afastar"><Icon name="Minus" size={16} /></button>
			<button class="btn" data-size="small" onclick={fitMap}><Icon name="Maximize" size={14} /> ajustar</button>
			<button class="btn" data-size="small" onclick={view.actualSize}><Icon name="ScanSearch" size={14} /> 100%</button>
			<span class="small muted">mapa</span>
			<div style="width: 200px"><SliderView control={seed} label="Mapa" /></div>
		</div>
	</div>
	<div style="position: relative; margin: var(--gap); min-height: 0; border: var(--border-width) solid var(--outline); border-radius: var(--radius); overflow: hidden; background: var(--surface)">
		<div bind:this={viewportElement} role="application" aria-label="Mapa" style="position: absolute; inset: 0; overflow: hidden; cursor: grab; outline: none" onkeydown={view.keydown} {@attach panZoom(view)} {@attach part(view, 'root')}>
			<div style="width: {MAP_WIDTH}px; height: {MAP_HEIGHT}px; transform-origin: 0 0; transform: translate({transform.current.x}px, {transform.current.y}px) scale({transform.current.scale}); position: absolute; will-change: transform">
				<canvas bind:this={canvas} style="display: block; width: {MAP_WIDTH}px; height: {MAP_HEIGHT}px"></canvas>
				{#each places as place (place.name)}
					<div style="position: absolute; left: {place.x}px; top: {place.y}px; transform: scale({1 / transform.current.scale}); transform-origin: 0 0; pointer-events: none; display: flex; align-items: center; gap: 4px">
						<span style="width: 10px; height: 10px; border-radius: 50%; background: var(--accent); border: 2px solid #fff"></span>
						<span class="badge" style="background: rgba(0, 0, 0, 0.6); color: #fff">{place.name}</span>
					</div>
				{/each}
			</div>
		</div>
		<Minimap {view} {source} />
	</div>
</div>
