<script lang="ts">
	import { Matrix, Random, Series, Signal, Slider, signal, ticker } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';
	import LineChart from '$lib/ui/charts/LineChart.svelte';
	import PageHeader from '$lib/ui/PageHeader.svelte';
	import SliderView from '$lib/ui/Slider.svelte';

	const COLUMNS = 56;
	const ROWS = 34;
	const CELL = 12;
	const GLIDER: readonly (readonly [number, number])[] = [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]];
	const NEIGHBORS = [-1, 0, 1];
	const SPEEDS = [800, 400, 200, 100, 50];

	function countNeighbors(cells: ArrayLike<number>, column: number, row: number): number {
		let alive = 0;
		for (const deltaRow of NEIGHBORS) {
			for (const deltaColumn of NEIGHBORS) {
				if (deltaRow === 0 && deltaColumn === 0) continue;
				const neighborColumn = (column + deltaColumn + COLUMNS) % COLUMNS;
				const neighborRow = (row + deltaRow + ROWS) % ROWS;
				alive += cells[neighborColumn * ROWS + neighborRow];
			}
		}
		return alive;
	}

	const world = new Matrix<number>([COLUMNS, ROWS], Uint8Array as never, 0);
	const random = new Random(4);
	const generation = signal(0);
	const population = new Series(120);
	const speed = new Slider({ min: 0, max: SPEEDS.length - 1, step: 1, value: 2, format: (index) => `${SPEEDS[index]} ms` });
	const speedIndex = fromReactive(speed.value);
	const generationValue = fromReactive(generation);
	const populationValues = fromReactive(population.values);
	const latestPopulation = fromReactive(population.latest);
	let running = $state(false);
	let canvas: HTMLCanvasElement | null = $state(null);
	let painting: number | undefined;

	const countPopulation = () => {
		const cells = world.data() as ArrayLike<number>;
		let alive = 0;
		for (let index = 0; index < cells.length; index++) alive += cells[index];
		return alive;
	};

	function draw() {
		const context = canvas?.getContext('2d');
		if (canvas === null || context === null || context === undefined) return;
		const cells = world.data() as ArrayLike<number>;
		const style = getComputedStyle(canvas);
		context.fillStyle = style.getPropertyValue('--surface') || '#111';
		context.fillRect(0, 0, COLUMNS * CELL, ROWS * CELL);
		context.fillStyle = style.getPropertyValue('--accent') || '#7c5cff';
		for (let column = 0; column < COLUMNS; column++) for (let row = 0; row < ROWS; row++) if (cells[column * ROWS + row] === 1) context.fillRect(column * CELL + 1, row * CELL + 1, CELL - 2, CELL - 2);
	}

	function step() {
		const cells = world.data() as ArrayLike<number>;
		const next = Uint8Array.from(cells as ArrayLike<number>);
		for (let column = 0; column < COLUMNS; column++) {
			for (let row = 0; row < ROWS; row++) {
				const neighbors = countNeighbors(cells, column, row);
				const alive = cells[column * ROWS + row] === 1;
				next[column * ROWS + row] = neighbors === 3 || (alive && neighbors === 2) ? 1 : 0;
			}
		}
		Signal.batch(() => {
			for (let column = 0; column < COLUMNS; column++) for (let row = 0; row < ROWS; row++) if (next[column * ROWS + row] !== cells[column * ROWS + row]) world.set(next[column * ROWS + row], column, row);
		});
		generation.update((value) => value + 1);
		population.push(countPopulation());
	}

	$effect(() => {
		if (canvas === null) return;
		draw();
		return world.data.subscribe(draw);
	});

	$effect(() => {
		if (!running) return;
		const clock = ticker(SPEEDS[speedIndex.current]);
		const stopListening = clock.count.subscribe(step);
		clock.start();
		return () => {
			stopListening();
			clock.stop();
		};
	});

	function cellAt(event: PointerEvent): [number, number] {
		const bounds = (event.currentTarget as HTMLCanvasElement).getBoundingClientRect();
		return [Math.min(COLUMNS - 1, Math.max(0, Math.floor(((event.clientX - bounds.left) / bounds.width) * COLUMNS))), Math.min(ROWS - 1, Math.max(0, Math.floor(((event.clientY - bounds.top) / bounds.height) * ROWS)))];
	}

	function paint(event: PointerEvent, value: number) {
		const [column, row] = cellAt(event);
		if (world.get(column, row) !== value) world.set(value, column, row);
	}

	function fillRandom() {
		Signal.batch(() => {
			for (let column = 0; column < COLUMNS; column++) for (let row = 0; row < ROWS; row++) world.set(random.chance(0.28) ? 1 : 0, column, row);
		});
		generation.set(0);
		population.clear();
		population.push(countPopulation());
	}

	function clear() {
		Signal.batch(() => {
			for (let column = 0; column < COLUMNS; column++) for (let row = 0; row < ROWS; row++) world.set(0, column, row);
		});
		generation.set(0);
		population.clear();
	}

	function placeGlider() {
		for (const [column, row] of GLIDER) world.set(1, column + 2, row + 2);
	}
</script>

<div class="page">
	<PageHeader title="Jogo da vida" summary="O mundo é um Matrix (grade em um único buffer). Clique e arraste para desenhar células; cada geração muda só o que precisa mudar e a população vira uma Series." />
	<div class="row">
		<button class="btn" data-kind="primary" onclick={() => (running = !running)}><Icon name={running ? 'Pause' : 'Play'} size={14} /> {running ? 'Pausar' : 'Rodar'}</button>
		<button class="btn" data-size="small" onclick={step}><Icon name="StepForward" size={14} /> Passo</button>
		<button class="btn" data-size="small" onclick={fillRandom}><Icon name="Shuffle" size={14} /> Aleatório</button>
		<button class="btn" data-size="small" onclick={placeGlider}>Planador</button>
		<button class="btn" data-size="small" onclick={clear}><Icon name="Eraser" size={14} /> Limpar</button>
		<div class="row" style="flex-wrap: nowrap">
			<span class="small muted">intervalo</span>
			<div style="width: 160px"><SliderView control={speed} label="Intervalo entre gerações" /></div>
		</div>
		<span class="badge">geração {generationValue.current}</span>
		<span class="badge" data-tone="success">{latestPopulation.current ?? 0} vivas</span>
	</div>
	<div class="card" style="padding: 0; overflow: hidden">
		<canvas
			bind:this={canvas}
			width={COLUMNS * CELL}
			height={ROWS * CELL}
			aria-label="Mundo do jogo da vida"
			style="width: 100%; display: block; cursor: crosshair; touch-action: none"
			onpointerdown={(event) => {
				event.currentTarget.setPointerCapture(event.pointerId);
				painting = world.get(...cellAt(event)) === 1 ? 0 : 1;
				paint(event, painting);
			}}
			onpointermove={(event) => {
				if (painting !== undefined) paint(event, painting);
			}}
			onpointerup={() => (painting = undefined)}
		></canvas>
	</div>
	<div class="card"><h3>População por geração</h3><LineChart values={populationValues.current} height={90} minimum={0} smooth={false} /></div>
</div>
