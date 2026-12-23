<script lang="ts">
	import { PathBuilder } from '@lotexiu/typescript';
	import { WEEKDAY_LABELS } from '@lotexiu/atlas/ui/charts/palette';
	import { createIntro } from './intro.svelte';

	const MARGIN = { top: 8, left: 36, bottom: 22 };
	const CELL_GAP = 3;
	const HOURS = 24;
	const HEIGHT = 240;

	let { grid, animated }: { grid: readonly (readonly number[])[]; animated: boolean } = $props();

	let measuredWidth = $state(400);
	let hovered = $state<{ day: number; hour: number } | undefined>(undefined);
	const progress = createIntro(() => grid.length, () => animated);

	const width = $derived(Math.max(10, Math.floor(measuredWidth)));
	const cellWidth = $derived((width - MARGIN.left - 8) / HOURS);
	const cellHeight = $derived((HEIGHT - MARGIN.top - MARGIN.bottom) / grid.length);
</script>

<div class="grid" style="gap: 6px">
	<div bind:clientWidth={measuredWidth} style="width: 100%; min-width: 0; overflow: hidden">
		<svg {width} height={HEIGHT} role="img" aria-label="Mapa de calor de atividade">
			{#each grid as row, day (day)}
				<g>
					<text x={MARGIN.left - 8} y={MARGIN.top + cellHeight * (day + 0.5) + 4} text-anchor="end" font-size="10" fill="var(--muted)">{WEEKDAY_LABELS[day]}</text>
					{#each row as value, hour (hour)}
						<path
							d={PathBuilder.roundedRect(MARGIN.left + cellWidth * hour + CELL_GAP / 2, MARGIN.top + cellHeight * day + CELL_GAP / 2, cellWidth - CELL_GAP, cellHeight - CELL_GAP, 4)}
							fill="var(--accent)"
							opacity={(0.08 + value * 0.92) * progress.current}
							stroke={hovered?.day === day && hovered.hour === hour ? 'var(--text)' : 'none'}
							role="presentation"
							onpointerenter={() => (hovered = { day, hour })}
							onpointerleave={() => (hovered = undefined)}
						/>
					{/each}
				</g>
			{/each}
			{#each [0, 6, 12, 18, 23] as hour (hour)}
				<text x={MARGIN.left + cellWidth * (hour + 0.5)} y={HEIGHT - 6} text-anchor="middle" font-size="10" fill="var(--muted)">{hour}h</text>
			{/each}
		</svg>
	</div>
	<span class="small muted">{hovered === undefined ? 'Passe o mouse sobre uma célula.' : `${WEEKDAY_LABELS[hovered.day]} às ${hovered.hour}h: ${Math.round(grid[hovered.day][hovered.hour] * 100)}% de atividade`}</span>
</div>
