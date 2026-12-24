<script lang="ts">
	import { PathBuilder, Random, ValueHistory } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';
	import PageHeader from '$lib/ui/PageHeader.svelte';

	type TShapeKind = 'circle' | 'square' | 'star';
	type TShape = { readonly id: number; readonly kind: TShapeKind; readonly x: number; readonly y: number; readonly size: number; readonly color: string };

	const COLORS = ['var(--accent)', 'var(--success)', 'var(--warning)', 'var(--danger)'];
	const KINDS: readonly { readonly kind: TShapeKind; readonly label: string }[] = [{ kind: 'circle', label: 'Círculo' }, { kind: 'square', label: 'Quadrado' }, { kind: 'star', label: 'Estrela' }];
	const CANVAS = { width: 520, height: 300 };
	const CODE = 'const historico = new ValueHistory()\nhistorico.add([...formas, novaForma])\nhistorico.undo()\nhistorico.canRedo()';

	const history = new ValueHistory<readonly TShape[]>();
	const random = new Random(21);
	let kind = $state<TShapeKind>('circle');
	let nextIdentifier = 1;
	const current = fromReactive(history.current);
	const canUndo = fromReactive(history.canUndo);
	const canRedo = fromReactive(history.canRedo);
	const index = fromReactive(history.index);
	const length = fromReactive(history.length);
	const shapes = $derived<readonly TShape[]>(current.current?.value ?? []);

	const squarePath = (shape: TShape) => PathBuilder.roundedRect(shape.x - shape.size, shape.y - shape.size, shape.size * 2, shape.size * 2, 6);
	const starPath = (shape: TShape) => PathBuilder.star({ x: shape.x, y: shape.y }, 5, shape.size * 1.3, shape.size * 0.55);

	function handleKey(event: KeyboardEvent) {
		if (!event.ctrlKey && !event.metaKey) return;
		const key = event.key.toLowerCase();
		if (key !== 'z' && key !== 'y') return;
		event.preventDefault();
		if (key === 'y' || event.shiftKey) history.redo();
		else history.undo();
	}

	function place(event: PointerEvent) {
		const bounds = (event.currentTarget as SVGElement).getBoundingClientRect();
		const shape: TShape = {
			id: nextIdentifier++,
			kind,
			x: ((event.clientX - bounds.left) / bounds.width) * CANVAS.width,
			y: ((event.clientY - bounds.top) / bounds.height) * CANVAS.height,
			size: random.int(14, 30),
			color: COLORS[random.int(0, COLORS.length - 1)]
		};
		history.add([...shapes, shape]);
	}
</script>

<div data-window-keys class="page" role="presentation" tabindex="-1" style="outline: none" onkeydown={handleKey}>
	<PageHeader title="Histórico" summary="Clique no quadro para desenhar. O ValueHistory guarda cada estado: desfazer e refazer andam pela linha do tempo, e desenhar depois de desfazer descarta o que seria refeito. Com o foco nesta janela, Ctrl+Z desfaz e Ctrl+Y ou Ctrl+Shift+Z refazem." />
	<div class="row">
		{#each KINDS as option (option.kind)}
			<button class="btn" data-size="small" data-kind={kind === option.kind ? 'primary' : undefined} onclick={() => (kind = option.kind)}>{option.label}</button>
		{/each}
		<button class="btn" data-size="small" disabled={!canUndo.current} onclick={() => history.undo()}><Icon name="Undo2" size={14} /> Desfazer</button>
		<button class="btn" data-size="small" disabled={!canRedo.current} onclick={() => history.redo()}><Icon name="Redo2" size={14} /> Refazer</button>
		<span class="badge">passo {index.current + 1} de {length.current}</span>
	</div>
	<div class="card" style="padding: 0; overflow: hidden">
		<svg viewBox="0 0 {CANVAS.width} {CANVAS.height}" width="100%" role="img" aria-label="Quadro de desenho" style="display: block; cursor: crosshair; background: color-mix(in srgb, var(--accent) 6%, var(--surface))" onpointerdown={place}>
			{#each shapes as shape (shape.id)}
				{#if shape.kind === 'circle'}
					<circle cx={shape.x} cy={shape.y} r={shape.size} fill={shape.color} opacity="0.8" />
				{:else if shape.kind === 'square'}
					<path d={squarePath(shape)} fill={shape.color} opacity="0.8" />
				{:else}
					<path d={starPath(shape)} fill={shape.color} opacity="0.8" />
				{/if}
			{/each}
		</svg>
	</div>
	<pre class="code">{CODE}</pre>
</div>
