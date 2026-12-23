<script lang="ts">
	import { PlainDate, Popover } from '@lotexiu/typescript';
	import { APP_BY_ID } from '@lotexiu/atlas/apps/registry';
	import { now } from '@lotexiu/atlas/core/clock';
	import { openApp } from '@lotexiu/atlas/core/desk';
	import type { TPanelPosition } from '@lotexiu/atlas/core/panel';
	import { fromReactive } from '@lotexiu/svelte';
	import MonthGrid from '$lib/ui/MonthGrid.svelte';
	import Popup from '$lib/ui/Popover.svelte';

	const PLACEMENTS = { bottom: 'top-end', top: 'bottom-end', left: 'right-end', right: 'left-end' } as const;

	const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
	const shortTimeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });
	const shortDateFormat = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' });
	const dateFormat = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

	let { position }: { position: TPanelPosition } = $props();

	const today = PlainDate.today();
	let visible = $state(today.with({ day: 1 }));
	let selected = $state(today);
	const time = fromReactive(now);
	const control = $derived(new Popover({ placement: PLACEMENTS[position], offset: 10 }));
	const compact = $derived(position === 'left' || position === 'right');
	const label = $derived((compact ? shortTimeFormat : timeFormat).format(time.current));

	function backToToday() {
		visible = today.with({ day: 1 });
		selected = today;
	}

	function openCalendar() {
		const calendar = APP_BY_ID.get('calendario');
		if (calendar !== undefined) openApp(calendar);
	}
</script>

<Popup {control} triggerName="Relógio e calendário" triggerClass="task clock-button">
	{#snippet triggerLabel()}
		<span class="clock-label">
			<span>{label}</span>
			<span class="muted">{shortDateFormat.format(time.current)}</span>
		</span>
	{/snippet}
	<div class="calendar-popup">
		<strong style="font-size: 28px" class="mono">{timeFormat.format(time.current)}</strong>
		<span class="small muted">{dateFormat.format(time.current)}</span>
		<MonthGrid {visible} {today} {selected} weekStart={7} onvisiblechange={(next) => (visible = next)} onchoose={(date) => (selected = date)} />
		<div class="row" style="justify-content: space-between">
			<button type="button" class="btn" data-size="small" onclick={backToToday}>Hoje</button>
			<button type="button" class="btn" data-size="small" onclick={openCalendar}>Abrir calendário</button>
		</div>
	</div>
</Popup>
