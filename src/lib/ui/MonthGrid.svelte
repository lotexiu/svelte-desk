<script lang="ts">
	import { CalendarUtils } from '@lotexiu/typescript';
	import type { PlainDate, TIsoWeekday } from '@lotexiu/typescript';
	import { WEEKDAY_NAMES } from '@lotexiu/atlas/ui/weekday-names';
	import Icon from './Icon.svelte';

	const MONTH_NAMES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

	let {
		visible,
		today,
		selected,
		weekStart,
		range,
		onvisiblechange,
		onchoose
	}: {
		visible: PlainDate;
		today: PlainDate;
		selected: PlainDate;
		weekStart: TIsoWeekday;
		range?: readonly [PlainDate, PlainDate];
		onvisiblechange: (visible: PlainDate) => void;
		onchoose: (date: PlainDate, extend: boolean) => void;
	} = $props();

	const cells = $derived(CalendarUtils.month(visible.year, visible.month, { weekStart }));
</script>

<div class="row" style="justify-content: space-between">
	<button type="button" class="btn" data-size="small" data-icon aria-label="Mês anterior" onclick={() => onvisiblechange(visible.subtract({ months: 1 }))}><Icon name="ChevronLeft" size={14} /></button>
	<strong>{MONTH_NAMES[visible.month - 1]} de {visible.year}</strong>
	<button type="button" class="btn" data-size="small" data-icon aria-label="Próximo mês" onclick={() => onvisiblechange(visible.add({ months: 1 }))}><Icon name="ChevronRight" size={14} /></button>
</div>
<div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px" role="grid" aria-label="Dias do mês">
	{#each CalendarUtils.weekdays(weekStart) as weekday (weekday)}
		<span class="small muted" style="text-align: center">{WEEKDAY_NAMES[weekday]}</span>
	{/each}
	{#each cells as cell (cell.date.toString())}
		{@const isSelected = cell.date.equals(selected)}
		{@const inRange = range !== undefined && CalendarUtils.inRange(cell.date, range[0], range[1])}
		<button
			type="button"
			role="gridcell"
			aria-selected={isSelected}
			class="btn"
			data-size="small"
			data-kind={isSelected ? 'primary' : undefined}
			style="padding: 0"
			style:opacity={cell.inMonth ? 1 : 0.4}
			style:background={inRange && !isSelected ? 'var(--accent-soft)' : undefined}
			style:border-color={cell.date.equals(today) ? 'var(--accent)' : undefined}
			onclick={(event) => onchoose(cell.date, event.shiftKey)}
		>
			{cell.date.day}
		</button>
	{/each}
</div>
