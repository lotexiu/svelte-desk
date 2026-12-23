<script lang="ts">
	import { createRimTiles } from '@lotexiu/atlas/themes/glass/rim-tiles';
	import type { TRimTiles } from '@lotexiu/atlas/themes/glass/rim-tiles';
	import { deskTheme } from '@lotexiu/atlas/themes/engine';
	import { fromReactive } from '@lotexiu/svelte';

	const THICKNESS_LIMIT = 28;
	const MINIMUM_SIDES = 4;
	const RED_SCALE = 1.3;
	const BLUE_SCALE = 0.7;
	const CHANNELS = [
		{ name: 'red', scale: RED_SCALE, values: '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0' },
		{ name: 'green', scale: 1, values: '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0' },
		{ name: 'blue', scale: BLUE_SCALE, values: '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0' }
	] as const;

	type TPiece = {
		readonly key: 'top' | 'bottom' | 'left' | 'right' | 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight';
		readonly x: number;
		readonly y: number;
		readonly width: number;
		readonly height: number;
		readonly radius: string;
	};

	let { windowId, x, y, width, height, layer }: { windowId: string; x: number; y: number; width: number; height: number; layer: number } = $props();

	const tokens = fromReactive(deskTheme.tokens);
	const radius = $derived(Number.parseFloat(String((tokens.current as Record<string, string>)['glass-radius'] ?? '0')));
	const tiles = $derived(radius >= MINIMUM_SIDES ? createRimTiles(radius, THICKNESS_LIMIT) : undefined);

	function piecesOf(rimTiles: TRimTiles, totalWidth: number, totalHeight: number): readonly TPiece[] {
		const { corner, thickness } = rimTiles;
		const stripWidth = totalWidth - corner * 2;
		const stripHeight = totalHeight - corner * 2;
		const round = (topLeft: number, topRight: number, bottomRight: number, bottomLeft: number) => `${topLeft}px ${topRight}px ${bottomRight}px ${bottomLeft}px`;
		return [
			{ key: 'top', x: corner, y: 0, width: stripWidth, height: thickness, radius: '0' },
			{ key: 'bottom', x: corner, y: totalHeight - thickness, width: stripWidth, height: thickness, radius: '0' },
			{ key: 'left', x: 0, y: corner, width: thickness, height: stripHeight, radius: '0' },
			{ key: 'right', x: totalWidth - thickness, y: corner, width: thickness, height: stripHeight, radius: '0' },
			{ key: 'topLeft', x: 0, y: 0, width: corner, height: corner, radius: round(corner, 0, 0, 0) },
			{ key: 'topRight', x: totalWidth - corner, y: 0, width: corner, height: corner, radius: round(0, corner, 0, 0) },
			{ key: 'bottomLeft', x: 0, y: totalHeight - corner, width: corner, height: corner, radius: round(0, 0, 0, corner) },
			{ key: 'bottomRight', x: totalWidth - corner, y: totalHeight - corner, width: corner, height: corner, radius: round(0, 0, corner, 0) }
		];
	}

	function filterIdentifierOf(piece: TPiece): string {
		return `glass-${windowId}-${piece.key}`;
	}

	function filtersMarkup(rimTiles: TRimTiles, rimPieces: readonly TPiece[]): string {
		const filters = rimPieces
			.map((piece) => {
				const channels = CHANNELS.map(
					(channel) =>
						`<feDisplacementMap in="SourceGraphic" in2="map" scale="${rimTiles.scale * channel.scale}" xChannelSelector="R" yChannelSelector="G" result="${channel.name}-shifted" /><feColorMatrix in="${channel.name}-shifted" type="matrix" values="${channel.values}" result="${channel.name}" />`
				).join('');
				return `<filter id="${filterIdentifierOf(piece)}" filterUnits="userSpaceOnUse" x="0" y="0" width="${piece.width}" height="${piece.height}" color-interpolation-filters="sRGB"><feImage href="${rimTiles[piece.key]}" x="0" y="0" width="${piece.width}" height="${piece.height}" preserveAspectRatio="none" result="map" />${channels}<feBlend in="red" in2="green" mode="screen" result="red-green" /><feBlend in="red-green" in2="blue" mode="screen" /></filter>`;
			})
			.join('');
		return `<svg width="0" height="0" style="position: absolute" aria-hidden="true">${filters}</svg>`;
	}

	const pieces = $derived(tiles === undefined ? [] : piecesOf(tiles, width, height));
	const visible = $derived(tiles !== undefined && width >= tiles.corner * MINIMUM_SIDES && height >= tiles.corner * MINIMUM_SIDES);
	const filters = $derived(tiles === undefined ? '' : filtersMarkup(tiles, pieces));
</script>

{#if visible}
	<div style="display: contents">{@html filters}</div>
	{#each pieces as piece (piece.key)}
		<i class="glass-rim" aria-hidden="true" style:translate="{x + piece.x}px {y + piece.y}px" style:width="{piece.width}px" style:height="{piece.height}px" style:border-radius={piece.radius} style:z-index={layer + 1} style:backdrop-filter="url(#{filterIdentifierOf(piece)})"></i>
	{/each}
{/if}
